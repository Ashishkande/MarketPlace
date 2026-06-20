"""add primary_image_file_id to products

Revision ID: 002_add_primary_image_file_id
Revises: 001_add_files_table
Create Date: 2024-06-04 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '002_add_primary_image_file_id'
down_revision = '001_add_files_table'
branch_labels = None
depends_on = None


def upgrade():
    # Add primary_image_file_id column to products table
    op.add_column('products', sa.Column('primary_image_file_id', postgresql.UUID(as_uuid=True), nullable=True))
    op.create_foreign_key('fk_products_primary_image_file_id', 'products', 'files', ['primary_image_file_id'], ['id'])


def downgrade():
    # Remove primary_image_file_id column from products table
    op.drop_constraint('fk_products_primary_image_file_id', 'products', type_='foreignkey')
    op.drop_column('products', 'primary_image_file_id')
