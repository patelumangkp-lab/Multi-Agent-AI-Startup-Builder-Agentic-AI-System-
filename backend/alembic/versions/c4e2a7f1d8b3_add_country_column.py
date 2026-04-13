"""add country column to startups and reports

Revision ID: c4e2a7f1d8b3
Revises: bb81518be3f5
Create Date: 2026-04-10 18:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'c4e2a7f1d8b3'
down_revision: Union[str, None] = 'bb81518be3f5'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add country column to startups table
    op.add_column('startups', sa.Column('country', sa.String(100), nullable=True, server_default=None))
    # Add country column to reports table
    op.add_column('reports', sa.Column('country', sa.String(100), nullable=True, server_default=None))


def downgrade() -> None:
    op.drop_column('reports', 'country')
    op.drop_column('startups', 'country')
