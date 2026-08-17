import pytest
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import uuid
import app.models  # Ensures all VenturePilot models register in Base.metadata
from httpx import AsyncClient, ASGITransport
from app.main import app, lifespan

@pytest.mark.asyncio
async def test_security_suite():
    async with lifespan(app):
        async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
            # 1. Unauthenticated access
            res1 = await ac.get("/api/v1/business")
            assert res1.status_code == 401

            # 2. Invalid JWT
            res2 = await ac.get("/api/v1/business", headers={"Authorization": "Bearer invalid_token_xyz"})
            assert res2.status_code == 401

            # Register User A & User B
            u1_email = f"userA_{uuid.uuid4().hex[:6]}@venturepilot.ai"
            u2_email = f"userB_{uuid.uuid4().hex[:6]}@venturepilot.ai"
            
            r1 = await ac.post("/api/v1/auth/register", json={"full_name": "User A", "email": u1_email, "password": "Password123!"})
            assert r1.status_code == 201
            t1 = r1.json()["data"]["access_token"]
            h1 = {"Authorization": f"Bearer {t1}"}

            r2 = await ac.post("/api/v1/auth/register", json={"full_name": "User B", "email": u2_email, "password": "Password123!"})
            assert r2.status_code == 201
            t2 = r2.json()["data"]["access_token"]
            h2 = {"Authorization": f"Bearer {t2}"}

            # User A creates Business & Goal
            b1_res = await ac.post("/api/v1/business", headers=h1, json={"name": "Biz A", "demo_mode": True})
            assert b1_res.status_code == 201
            g1_res = await ac.post("/api/v1/goals", headers=h1, json={"title": "Goal A", "target_metric": "users", "target_value": 10})
            assert g1_res.status_code == 201
            g1_id = g1_res.json()["data"]["id"]

            # User B creates Business
            b2_res = await ac.post("/api/v1/business", headers=h2, json={"name": "Biz B", "demo_mode": True})
            assert b2_res.status_code == 201

            # 3. User B attempts to access User A's Goal (IDOR Tenant Isolation Test)
            g1_by_userB = await ac.get(f"/api/v1/goals/{g1_id}", headers=h2)
            assert g1_by_userB.status_code == 404

            # User A executes Goal to generate Decision & Approval
            await ac.post(f"/api/v1/goals/{g1_id}/plan", headers=h1)
            await ac.post(f"/api/v1/goals/{g1_id}/execute", headers=h1)

            # Get User A's pending approvals (or create explicit approval for approval authorization test)
            app_res = await ac.get("/api/v1/approvals?status=pending", headers=h1)
            approvals = app_res.json()["data"]
            if not approvals:
                # If AI CEO decision did not require approval, seed one for security verification
                from app.models.decision import Approval
                from app.db.session import AsyncSessionLocal
                async with AsyncSessionLocal() as db_sess:
                    b_id = uuid.UUID(b1_res.json()["data"]["id"])
                    g_id = uuid.UUID(g1_id)
                    app_obj = Approval(
                        business_id=b_id,
                        goal_id=g_id,
                        action="launch_outreach",
                        reason="Security test seed",
                        status="pending"
                    )
                    db_sess.add(app_obj)
                    await db_sess.commit()
                    app1_id = str(app_obj.id)
            else:
                app1_id = approvals[0]["id"]

            # 4. User B attempts to approve User A's approval request
            app_by_userB = await ac.post(f"/api/v1/approvals/{app1_id}/approve", headers=h2, json={"review_note": "Hacked"})
            assert app_by_userB.status_code == 404

            # 5. User A approves approval request (Valid)
            app_by_userA = await ac.post(f"/api/v1/approvals/{app1_id}/approve", headers=h1, json={"review_note": "Legit"})
            assert app_by_userA.status_code == 200

            # 6. Double Approval Prevention (Replay Attack Protection)
            re_approve = await ac.post(f"/api/v1/approvals/{app1_id}/approve", headers=h1, json={"review_note": "Replay"})
            assert re_approve.status_code == 409

            # 7. Malformed UUID & Path Traversal / SQL Injection Protection
            for bad_id in ["' OR 1=1 --", "1", "abc", "random-string"]:
                sql_inj = await ac.get(f"/api/v1/goals/{bad_id}", headers=h1)
                assert sql_inj.status_code == 422, f"Expected 422 for malformed ID '{bad_id}', got {sql_inj.status_code}"

            path_traversal = await ac.get("/api/v1/goals/../../etc/passwd", headers=h1)
            assert path_traversal.status_code in (404, 422), f"Expected 404/422 for path traversal, got {path_traversal.status_code}"

            print("SECURITY SUITE COMPLETED: ALL SECURITY CONTROLS VERIFIED OK!")

if __name__ == "__main__":
    import asyncio
    asyncio.run(test_security_suite())
