"""initial migration

Revision ID: 001_initial
Revises: 
Create Date: 2026-08-15

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects.postgresql import UUID, JSONB

revision: str = '001_initial'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

UUID_DEFAULT = sa.text("gen_random_uuid()")

def upgrade() -> None:
    op.create_table(
        'users',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, server_default=UUID_DEFAULT),
        sa.Column('email', sa.String(320), unique=True, index=True, nullable=False),
        sa.Column('email_verified', sa.Boolean(), server_default=sa.text('false')),
        sa.Column('hashed_pw', sa.Text(), nullable=False),
        sa.Column('full_name', sa.String(255), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_table(
        'businesses',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, server_default=UUID_DEFAULT),
        sa.Column('name', sa.String(255), nullable=False),
        sa.Column('industry', sa.String(120), nullable=True),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('target_customer', sa.Text(), nullable=True),
        sa.Column('location', sa.String(255), nullable=True),
        sa.Column('business_stage', sa.String(60), nullable=True),
        sa.Column('primary_goal', sa.Text(), nullable=True),
        sa.Column('website', sa.String(500), nullable=True),
        sa.Column('revenue_range', sa.String(120), nullable=True),
        sa.Column('currency', sa.String(3), server_default='INR'),
        sa.Column('demo_mode', sa.Boolean(), server_default=sa.text('false')),
        sa.Column('ai_automation_rate', sa.Numeric(5, 4), server_default=sa.text('0')),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_table(
        'user_businesses',
        sa.Column('user_id', UUID(as_uuid=True), sa.ForeignKey('users.id', ondelete='CASCADE'), primary_key=True),
        sa.Column('business_id', UUID(as_uuid=True), sa.ForeignKey('businesses.id', ondelete='CASCADE'), primary_key=True),
        sa.Column('role', sa.String(20), server_default='owner'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_table(
        'refresh_tokens',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, server_default=UUID_DEFAULT),
        sa.Column('user_id', UUID(as_uuid=True), sa.ForeignKey('users.id', ondelete='CASCADE'), index=True),
        sa.Column('token_hash', sa.String(255), unique=True, index=True),
        sa.Column('expires_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('revoked', sa.Boolean(), server_default=sa.text('false')),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column('user_agent', sa.String(255), nullable=True),
    )
    op.create_table(
        'business_goals',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, server_default=UUID_DEFAULT),
        sa.Column('business_id', UUID(as_uuid=True), sa.ForeignKey('businesses.id', ondelete='CASCADE'), index=True),
        sa.Column('title', sa.String(255), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('target_metric', sa.String(120), nullable=False),
        sa.Column('target_value', sa.Numeric(12, 2), nullable=False),
        sa.Column('timeframe', sa.String(60), nullable=True),
        sa.Column('deadline', sa.DateTime(timezone=True), nullable=True),
        sa.Column('priority', sa.String(20), server_default='medium'),
        sa.Column('status', sa.String(20), server_default='active', index=True),
        sa.Column('strategy', JSONB, nullable=True),
        sa.Column('progress_value', sa.Numeric(12, 2), server_default=sa.text('0')),
        sa.Column('progress_pct', sa.Numeric(5, 2), server_default=sa.text('0')),
        sa.Column('created_by', UUID(as_uuid=True), sa.ForeignKey('users.id'), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_table(
        'approvals',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, server_default=UUID_DEFAULT),
        sa.Column('business_id', UUID(as_uuid=True), sa.ForeignKey('businesses.id', ondelete='CASCADE'), index=True),
        sa.Column('agent_id', sa.String(80), nullable=True),
        sa.Column('goal_id', UUID(as_uuid=True), sa.ForeignKey('business_goals.id'), nullable=True),
        sa.Column('task_id', UUID(as_uuid=True), nullable=True),
        sa.Column('action', sa.Text(), nullable=False),
        sa.Column('reason', sa.Text(), nullable=True),
        sa.Column('ai_recommendation', sa.Text(), nullable=True),
        sa.Column('expected_impact', sa.Text(), nullable=True),
        sa.Column('risk_level', sa.String(20), server_default='medium'),
        sa.Column('status', sa.String(20), server_default='pending', index=True),
        sa.Column('requested_by', sa.String(30), server_default='ai'),
        sa.Column('requested_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column('reviewed_by', UUID(as_uuid=True), sa.ForeignKey('users.id'), nullable=True),
        sa.Column('reviewed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('review_note', sa.Text(), nullable=True),
    )
    op.create_table(
        'goal_plans',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, server_default=UUID_DEFAULT),
        sa.Column('goal_id', UUID(as_uuid=True), sa.ForeignKey('business_goals.id', ondelete='CASCADE'), index=True),
        sa.Column('strategy', JSONB, nullable=True),
        sa.Column('tasks_json', JSONB, nullable=True),
        sa.Column('status', sa.String(20), server_default='active'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_table(
        'plan_tasks',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, server_default=UUID_DEFAULT),
        sa.Column('plan_id', UUID(as_uuid=True), sa.ForeignKey('goal_plans.id', ondelete='CASCADE'), index=True),
        sa.Column('agent_id', sa.String(80), nullable=False),
        sa.Column('title', sa.String(255), nullable=False),
        sa.Column('description', sa.Text(), nullable=True),
        sa.Column('priority', sa.Integer(), server_default=sa.text('1')),
        sa.Column('status', sa.String(30), server_default='pending', index=True),
        sa.Column('input_json', JSONB, nullable=True),
        sa.Column('output_json', JSONB, nullable=True),
        sa.Column('error', sa.Text(), nullable=True),
        sa.Column('approval_id', UUID(as_uuid=True), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
        sa.Column('started_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
    )
    op.create_table(
        'agents',
        sa.Column('id', sa.String(80), primary_key=True),
        sa.Column('name', sa.String(120), nullable=False),
        sa.Column('purpose', sa.Text(), nullable=True),
        sa.Column('allowed_tools', JSONB, server_default=sa.text("'[]'::jsonb")),
        sa.Column('permission_scope', sa.String(80), nullable=False),
        sa.Column('status', sa.String(20), server_default='active'),
    )
    op.execute("""
        INSERT INTO agents (id, name, purpose, allowed_tools, permission_scope, status) VALUES
        ('research', 'Market Research Agent', 'Research market, competitors, trends.', '["business_context_tool","goal_context_tool","analytics_context_tool"]', 'read:internal', 'active'),
        ('prospecting', 'Prospecting Agent', 'Find and qualify leads.', '["business_context_tool","goal_context_tool"]', 'read-write:leads', 'planned'),
        ('sales_intelligence', 'Sales Intelligence Agent', 'Score leads, identify buying signals.', '["business_context_tool","goal_context_tool"]', 'read-write:leads', 'planned'),
        ('marketing', 'Marketing Agent', 'Campaign/content strategy, offers.', '["business_context_tool","goal_context_tool"]', 'read-write:campaigns', 'planned'),
        ('outreach', 'Outreach / Follow-up Agent', 'Prepare and manage authorized outreach.', '["queue_outreach","record_event"]', 'read-write:campaigns', 'planned'),
        ('customer_success', 'Customer Success Agent', 'Retention, feedback, churn risk.', '["search_customers","record_feedback","update_customer"]', 'read-write:customers', 'planned'),
        ('finance', 'Finance Agent', 'Revenue, expenses, unit economics.', '["record_transaction","record_expense","get_metrics"]', 'read-write:finance', 'planned'),
        ('analytics', 'Analytics Agent', 'Performance and campaign analysis.', '["analytics_context_tool","goal_context_tool"]', 'read:analytics', 'planned'),
        ('ceo', 'AI CEO / Orchestrator', 'Goal interpretation, planning, decisioning.', '["gemini_direct","interpret_goal","create_plan","route_task","analyze_results","make_decision"]', 'admin:full', 'active')
    ON CONFLICT (id) DO NOTHING;
    """)
    op.create_table(
        'decisions',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, server_default=UUID_DEFAULT),
        sa.Column('business_id', UUID(as_uuid=True), sa.ForeignKey('businesses.id', ondelete='CASCADE'), index=True),
        sa.Column('goal_id', UUID(as_uuid=True), sa.ForeignKey('business_goals.id'), nullable=True, index=True),
        sa.Column('agent_id', sa.String(80), nullable=True),
        sa.Column('rationale', sa.Text(), nullable=False),
        sa.Column('action_type', sa.String(120), nullable=False),
        sa.Column('recommended_next_action', sa.Text(), nullable=True),
        sa.Column('expected_impact', sa.Text(), nullable=True),
        sa.Column('risk', sa.Text(), nullable=True),
        sa.Column('requires_approval', sa.Boolean(), server_default=sa.text('false')),
        sa.Column('approval_id', UUID(as_uuid=True), nullable=True),
        sa.Column('applied', sa.Boolean(), server_default=sa.text('false')),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_table(
        'agent_runs',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, server_default=UUID_DEFAULT),
        sa.Column('business_id', UUID(as_uuid=True), sa.ForeignKey('businesses.id', ondelete='CASCADE'), index=True),
        sa.Column('goal_id', UUID(as_uuid=True), sa.ForeignKey('business_goals.id'), nullable=True, index=True),
        sa.Column('agent_id', sa.String(80), sa.ForeignKey('agents.id'), nullable=False),
        sa.Column('plan_task_id', UUID(as_uuid=True), sa.ForeignKey('plan_tasks.id'), nullable=True),
        sa.Column('status', sa.String(20), server_default='running'),
        sa.Column('input_json', JSONB, nullable=True),
        sa.Column('output_json', JSONB, nullable=True),
        sa.Column('started_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('completed_at', sa.DateTime(timezone=True), nullable=True),
        sa.Column('error', sa.Text(), nullable=True),
        sa.Column('prompt_tokens', sa.BigInteger(), server_default=sa.text('0')),
        sa.Column('total_tokens', sa.BigInteger(), server_default=sa.text('0')),
        sa.Column('model', sa.String(120), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_table(
        'agent_actions',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, server_default=UUID_DEFAULT),
        sa.Column('agent_run_id', UUID(as_uuid=True), sa.ForeignKey('agent_runs.id', ondelete='CASCADE'), index=True),
        sa.Column('task_id', UUID(as_uuid=True), sa.ForeignKey('plan_tasks.id'), nullable=True, index=True),
        sa.Column('tool_name', sa.String(120), nullable=False),
        sa.Column('input_json', JSONB, nullable=True),
        sa.Column('output_json', JSONB, nullable=True),
        sa.Column('error', sa.Text(), nullable=True),
        sa.Column('approval_required', sa.Boolean(), server_default=sa.text('false')),
        sa.Column('approval_id', UUID(as_uuid=True), nullable=True),
        sa.Column('simulated', sa.Boolean(), server_default=sa.text('false')),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_table(
        'tool_calls',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, server_default=UUID_DEFAULT),
        sa.Column('business_id', UUID(as_uuid=True), sa.ForeignKey('businesses.id', ondelete='CASCADE'), index=True),
        sa.Column('agent_run_id', UUID(as_uuid=True), sa.ForeignKey('agent_runs.id'), nullable=True, index=True),
        sa.Column('task_id', UUID(as_uuid=True), sa.ForeignKey('plan_tasks.id'), nullable=True, index=True),
        sa.Column('tool_name', sa.String(120), nullable=False),
        sa.Column('permission_required', sa.String(80), nullable=True),
        sa.Column('approved', sa.Boolean(), server_default=sa.text('false')),
        sa.Column('input_json', JSONB, nullable=True),
        sa.Column('output_json', JSONB, nullable=True),
        sa.Column('error', sa.Text(), nullable=True),
        sa.Column('prompt_tokens', sa.BigInteger(), server_default=sa.text('0')),
        sa.Column('total_tokens', sa.BigInteger(), server_default=sa.text('0')),
        sa.Column('model', sa.String(120), nullable=True),
        sa.Column('simulated', sa.Boolean(), server_default=sa.text('false')),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_table(
        'execution_events',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, server_default=UUID_DEFAULT),
        sa.Column('business_id', UUID(as_uuid=True), sa.ForeignKey('businesses.id', ondelete='CASCADE'), index=True),
        sa.Column('goal_id', UUID(as_uuid=True), sa.ForeignKey('business_goals.id'), nullable=True),
        sa.Column('plan_id', UUID(as_uuid=True), sa.ForeignKey('goal_plans.id'), nullable=True),
        sa.Column('task_id', UUID(as_uuid=True), sa.ForeignKey('plan_tasks.id'), nullable=True),
        sa.Column('agent_id', sa.String(80), nullable=True),
        sa.Column('agent_run_id', UUID(as_uuid=True), sa.ForeignKey('agent_runs.id'), nullable=True),
        sa.Column('approval_id', UUID(as_uuid=True), nullable=True),
        sa.Column('type', sa.String(80), nullable=False, index=True),
        sa.Column('actor', sa.String(30), nullable=True),
        sa.Column('status', sa.String(20), nullable=True),
        sa.Column('detail', JSONB, nullable=True),
        sa.Column('simulated', sa.Boolean(), server_default=sa.text('false')),
        sa.Column('request_id', sa.String(120), nullable=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )
    op.create_table(
        'analytics_events',
        sa.Column('id', UUID(as_uuid=True), primary_key=True, server_default=UUID_DEFAULT),
        sa.Column('business_id', UUID(as_uuid=True), sa.ForeignKey('businesses.id', ondelete='CASCADE'), index=True),
        sa.Column('event_type', sa.String(80), nullable=False),
        sa.Column('metric_key', sa.String(120), nullable=True, index=True),
        sa.Column('value_json', JSONB, nullable=True),
        sa.Column('recorded_at', sa.DateTime(timezone=True), server_default=sa.func.now()),
    )


def downgrade() -> None:
    op.drop_table('analytics_events')
    op.drop_table('execution_events')
    op.drop_table('tool_calls')
    op.drop_table('agent_actions')
    op.drop_table('agent_runs')
    op.drop_table('decisions')
    op.drop_table('goal_plans')
    op.drop_table('plan_tasks')
    op.drop_table('approvals')
    op.execute('DELETE FROM agents')
    op.drop_table('agents')
    op.drop_table('business_goals')
    op.drop_table('user_businesses')
    op.drop_table('refresh_tokens')
    op.drop_table('businesses')
    op.drop_table('users')
