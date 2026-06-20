"""add files table

Revision ID: 001_add_files_table
Revises: 
Create Date: 2024-06-04 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '001_add_files_table'
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    # Create FileType enum
    filetype_enum = postgresql.ENUM(
    'PRODUCT_IMAGE',
    'PROFILE_PHOTO',
    'PRIVATE_GALLERY',
    name='filetype',
    create_type=False
)
    filetype_enum.create(op.get_bind())
    
    # Create StorageBackend enum
    storagebackend_enum = postgresql.ENUM(
    'LOCAL',
    'S3',
    'CLOUDINARY',
    name='storagebackend',
    create_type=False
)
    storagebackend_enum.create(op.get_bind())
    
    # Create files table
    op.create_table(
        'files',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True, server_default=sa.text('gen_random_uuid()')),
        sa.Column('file_name', sa.String(), nullable=False),
        sa.Column('file_type',filetype_enum,nullable=False),
        sa.Column('storage_backend',storagebackend_enum,nullable=False,server_default='LOCAL'),
        sa.Column('storage_key', sa.String(), nullable=False, unique=True),
        sa.Column('file_size', sa.Integer(), nullable=True),
        sa.Column('mime_type', sa.String(), nullable=True),
        sa.Column('width', sa.Integer(), nullable=True),
        sa.Column('height', sa.Integer(), nullable=True),
        sa.Column('is_active', sa.Boolean(), nullable=False, server_default='true'),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('uploaded_by', sa.Integer(), nullable=True),
        sa.ForeignKeyConstraint(['uploaded_by'], ['users.id'], ),
    )
    
    # Add file_id column to product_images
    op.add_column('product_images', sa.Column('file_id', postgresql.UUID(as_uuid=True), nullable=True))
    op.create_foreign_key('fk_product_images_file_id', 'product_images', 'files', ['file_id'], ['id'])
    
    # Make image_url nullable for backward compatibility
    op.alter_column('product_images', 'image_url', nullable=True)


def downgrade():
    # Remove file_id column from product_images
    op.drop_constraint('fk_product_images_file_id', 'product_images', type_='foreignkey')
    op.drop_column('product_images', 'file_id')
    
    # Make image_url non-nullable again
    op.alter_column('product_images', 'image_url', nullable=False)
    
    # Drop files table
    op.drop_table('files')
    
    # Drop enums
    postgresql.ENUM(name='filetype').drop(op.get_bind())
    postgresql.ENUM(name='storagebackend').drop(op.get_bind())
