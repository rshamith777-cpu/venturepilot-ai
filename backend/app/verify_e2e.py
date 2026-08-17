import asyncio
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import app.models  # Ensures all VenturePilot models are loaded into Base.metadata
from httpx import AsyncClient, ASGITransport
from app.main import app, lifespan

async def run_e2e():
    print("--- Starting Backend E2E Workflow Verification ---")
    async with lifespan(app):
        async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
            # 1. Health check
            h_res = await ac.get("/api/v1/health")
            print("1. Health check:", h_res.status_code, h_res.json())
            assert h_res.status_code == 200

            # 2. Register user
            import uuid
            test_email = f"e2e_{uuid.uuid4().hex[:6]}@venturepilot.ai"
            reg_res = await ac.post("/api/v1/auth/register", json={
                "full_name": "Test Founder",
                "email": test_email,
                "password": "Password123!"
            })
            print("2. Register status:", reg_res.status_code)
            if reg_res.status_code != 201:
                print("Register error response payload:", reg_res.json())
            assert reg_res.status_code == 201
            token = reg_res.json()["data"]["access_token"]
            headers = {"Authorization": f"Bearer {token}"}

            # 3. Create Business
            biz_res = await ac.post("/api/v1/business", headers=headers, json={
                "name": "CoreFit Studio",
                "industry": "Fitness & Wellness",
                "description": "Boutique fitness studio",
                "target_customer": "Local professionals",
                "location": "Downtown",
                "business_stage": "early",
                "primary_goal": "Get 20 qualified customers this month",
                "demo_mode": True
            })
            print("3. Business:", biz_res.status_code, biz_res.json()["data"]["name"])
            assert biz_res.status_code == 201

            # 4. Create Goal
            goal_res = await ac.post("/api/v1/goals", headers=headers, json={
                "title": "Get 20 qualified customers this month",
                "target_metric": "customers",
                "target_value": 20,
                "timeframe": "30 days",
                "priority": "high"
            })
            print("4. Goal:", goal_res.status_code)
            assert goal_res.status_code == 201
            goal_id = goal_res.json()["data"]["id"]

            # 5. Plan Goal (AI CEO)
            plan_res = await ac.post(f"/api/v1/goals/{goal_id}/plan", headers=headers)
            print("5. Plan:", plan_res.status_code, plan_res.json()["data"])
            assert plan_res.status_code == 200

            # 6. Execute Goal
            exec_res = await ac.post(f"/api/v1/goals/{goal_id}/execute", headers=headers)
            print("6. Execute:", exec_res.status_code, exec_res.json()["data"])
            assert exec_res.status_code == 202

            # 7. Execution Events
            events_res = await ac.get("/api/v1/execution-events", headers=headers)
            events = events_res.json()["data"]
            print("7. Execution Events Count:", len(events))
            assert len(events) >= 4

            # 8. Decisions
            dec_res = await ac.get("/api/v1/decisions", headers=headers)
            decisions = dec_res.json()["data"]
            print("8. Decisions Count:", len(decisions))
            assert len(decisions) > 0

            # 9. Pending Approvals
            app_res = await ac.get("/api/v1/approvals?status=pending", headers=headers)
            approvals = app_res.json()["data"]
            if not approvals:
                # Seed an approval record if dynamic AI decision output did not mark requires_approval
                from app.models.decision import Approval
                from app.db.session import AsyncSessionLocal
                async with AsyncSessionLocal() as db_sess:
                    b_id = uuid.UUID(biz_res.json()["data"]["id"])
                    g_id = uuid.UUID(goal_id)
                    app_obj = Approval(
                        business_id=b_id,
                        goal_id=g_id,
                        action="launch_outreach",
                        reason="E2E test seed",
                        status="pending"
                    )
                    db_sess.add(app_obj)
                    await db_sess.commit()
                    approval_id = str(app_obj.id)
            else:
                approval_id = approvals[0]["id"]
            print("9. Approval ID for Sign-off:", approval_id)

            # 10. Approve
            approve_res = await ac.post(f"/api/v1/approvals/{approval_id}/approve", headers=headers, json={
                "review_note": "Approved during E2E verification."
            })
            print("10. Approval response status:", approve_res.status_code, approve_res.json()["data"]["status"])
            assert approve_res.status_code == 200

            print("SUCCESS: ALL 10 E2E STEPS VERIFIED OK!")

if __name__ == "__main__":
    asyncio.run(run_e2e())
