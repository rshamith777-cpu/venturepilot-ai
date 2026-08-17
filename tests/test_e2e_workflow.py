import asyncio
import pytest
from httpx import AsyncClient, ASGITransport
from app.main import app

@pytest.mark.asyncio
async def test_full_e2e_workflow():
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://test") as ac:
        # 1. Register user
        reg_res = await ac.post("/api/v1/auth/register", json={
            "full_name": "Test Founder",
            "email": "founder@testventure.com",
            "password": "Password123!"
        })
        assert reg_res.status_code == 201
        data = reg_res.json()["data"]
        token = data["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # 2. Login user
        login_res = await ac.post("/api/v1/auth/login", json={
            "email": "founder@testventure.com",
            "password": "Password123!"
        })
        assert login_res.status_code == 200

        # 3. Create Business
        biz_res = await ac.post("/api/v1/business", headers=headers, json={
            "name": "Acme SaaS",
            "industry": "B2B Software",
            "description": "AI-powered CRM for SMBs",
            "target_customer": "Small business owners",
            "location": "Global",
            "business_stage": "early",
            "primary_goal": "Scale revenue",
            "demo_mode": True
        })
        assert biz_res.status_code == 201
        biz_id = biz_res.json()["data"]["id"]

        # 4. Create Goal
        goal_res = await ac.post("/api/v1/goals", headers=headers, json={
            "title": "Acquire 20 qualified customers",
            "target_metric": "customers",
            "target_value": 20,
            "timeframe": "30 days",
            "priority": "high"
        })
        assert goal_res.status_code == 201
        goal_id = goal_res.json()["data"]["id"]

        # 5. Plan Goal (AI CEO)
        plan_res = await ac.post(f"/api/v1/goals/{goal_id}/plan", headers=headers)
        assert plan_res.status_code == 200

        # 6. Execute Goal (Research Agent + Decision + Approval Creation)
        exec_res = await ac.post(f"/api/v1/goals/{goal_id}/execute", headers=headers)
        assert exec_res.status_code == 202

        # 7. Check Execution Events
        events_res = await ac.get("/api/v1/execution-events", headers=headers)
        assert events_res.status_code == 200
        events = events_res.json()["data"]
        event_types = [e["type"] for e in events]
        assert "goal_created" in event_types
        assert "plan_created" in event_types
        assert "agent_started" in event_types
        assert "agent_completed" in event_types

        # 8. Check Decisions
        dec_res = await ac.get("/api/v1/decisions", headers=headers)
        assert dec_res.status_code == 200
        decisions = dec_res.json()["data"]
        assert len(decisions) > 0

        # 9. Check Pending Approvals
        app_res = await ac.get("/api/v1/approvals?status=pending", headers=headers)
        assert app_res.status_code == 200
        approvals = app_res.json()["data"]
        assert len(approvals) > 0
        approval_id = approvals[0]["id"]

        # 10. Approve Pending Action
        approve_action_res = await ac.post(f"/api/v1/approvals/{approval_id}/approve", headers=headers, json={
            "review_note": "Approved by founder."
        })
        assert approve_action_res.status_code == 200
        assert approve_action_res.json()["data"]["status"] == "approved"

        # 11. Verify Updated Approval Events
        updated_events_res = await ac.get("/api/v1/execution-events", headers=headers)
        updated_types = [e["type"] for e in updated_events_res.json()["data"]]
        assert "approval_approved" in updated_types
