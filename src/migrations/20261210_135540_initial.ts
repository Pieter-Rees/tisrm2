import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`nieuws\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text,
  	\`category_id\` integer,
  	\`summary\` text,
  	\`lead_photo_id\` integer,
  	\`body\` text,
  	\`meta_title\` text,
  	\`meta_description\` text,
  	\`slug\` text,
  	\`published_at\` text,
  	\`ready_for_review\` integer DEFAULT false,
  	\`review_note\` text,
  	\`created_by_id\` integer,
  	\`ever_published\` integer DEFAULT false,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`_status\` text DEFAULT 'draft',
  	FOREIGN KEY (\`category_id\`) REFERENCES \`categorieen\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`lead_photo_id\`) REFERENCES \`afbeeldingen\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`created_by_id\`) REFERENCES \`gebruikers\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`nieuws_category_idx\` ON \`nieuws\` (\`category_id\`);`)
  await db.run(sql`CREATE INDEX \`nieuws_lead_photo_idx\` ON \`nieuws\` (\`lead_photo_id\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`nieuws_slug_idx\` ON \`nieuws\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`nieuws_published_at_idx\` ON \`nieuws\` (\`published_at\`);`)
  await db.run(sql`CREATE INDEX \`nieuws_created_by_idx\` ON \`nieuws\` (\`created_by_id\`);`)
  await db.run(sql`CREATE INDEX \`nieuws_updated_at_idx\` ON \`nieuws\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`nieuws_created_at_idx\` ON \`nieuws\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`nieuws__status_idx\` ON \`nieuws\` (\`_status\`);`)
  await db.run(sql`CREATE TABLE \`nieuws_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`bijlagen_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`nieuws\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`bijlagen_id\`) REFERENCES \`bijlagen\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`nieuws_rels_order_idx\` ON \`nieuws_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`nieuws_rels_parent_idx\` ON \`nieuws_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`nieuws_rels_path_idx\` ON \`nieuws_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`nieuws_rels_bijlagen_id_idx\` ON \`nieuws_rels\` (\`bijlagen_id\`);`)
  await db.run(sql`CREATE TABLE \`_nieuws_v\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`parent_id\` integer,
  	\`version_title\` text,
  	\`version_category_id\` integer,
  	\`version_summary\` text,
  	\`version_lead_photo_id\` integer,
  	\`version_body\` text,
  	\`version_meta_title\` text,
  	\`version_meta_description\` text,
  	\`version_slug\` text,
  	\`version_published_at\` text,
  	\`version_ready_for_review\` integer DEFAULT false,
  	\`version_review_note\` text,
  	\`version_created_by_id\` integer,
  	\`version_ever_published\` integer DEFAULT false,
  	\`version_updated_at\` text,
  	\`version_created_at\` text,
  	\`version__status\` text DEFAULT 'draft',
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`latest\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`nieuws\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_category_id\`) REFERENCES \`categorieen\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_lead_photo_id\`) REFERENCES \`afbeeldingen\`(\`id\`) ON UPDATE no action ON DELETE set null,
  	FOREIGN KEY (\`version_created_by_id\`) REFERENCES \`gebruikers\`(\`id\`) ON UPDATE no action ON DELETE set null
  );
  `)
  await db.run(sql`CREATE INDEX \`_nieuws_v_parent_idx\` ON \`_nieuws_v\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_nieuws_v_version_version_category_idx\` ON \`_nieuws_v\` (\`version_category_id\`);`)
  await db.run(sql`CREATE INDEX \`_nieuws_v_version_version_lead_photo_idx\` ON \`_nieuws_v\` (\`version_lead_photo_id\`);`)
  await db.run(sql`CREATE INDEX \`_nieuws_v_version_version_slug_idx\` ON \`_nieuws_v\` (\`version_slug\`);`)
  await db.run(sql`CREATE INDEX \`_nieuws_v_version_version_published_at_idx\` ON \`_nieuws_v\` (\`version_published_at\`);`)
  await db.run(sql`CREATE INDEX \`_nieuws_v_version_version_created_by_idx\` ON \`_nieuws_v\` (\`version_created_by_id\`);`)
  await db.run(sql`CREATE INDEX \`_nieuws_v_version_version_updated_at_idx\` ON \`_nieuws_v\` (\`version_updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_nieuws_v_version_version_created_at_idx\` ON \`_nieuws_v\` (\`version_created_at\`);`)
  await db.run(sql`CREATE INDEX \`_nieuws_v_version_version__status_idx\` ON \`_nieuws_v\` (\`version__status\`);`)
  await db.run(sql`CREATE INDEX \`_nieuws_v_created_at_idx\` ON \`_nieuws_v\` (\`created_at\`);`)
  await db.run(sql`CREATE INDEX \`_nieuws_v_updated_at_idx\` ON \`_nieuws_v\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`_nieuws_v_latest_idx\` ON \`_nieuws_v\` (\`latest\`);`)
  await db.run(sql`CREATE TABLE \`_nieuws_v_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`bijlagen_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`_nieuws_v\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`bijlagen_id\`) REFERENCES \`bijlagen\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`_nieuws_v_rels_order_idx\` ON \`_nieuws_v_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`_nieuws_v_rels_parent_idx\` ON \`_nieuws_v_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`_nieuws_v_rels_path_idx\` ON \`_nieuws_v_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`_nieuws_v_rels_bijlagen_id_idx\` ON \`_nieuws_v_rels\` (\`bijlagen_id\`);`)
  await db.run(sql`CREATE TABLE \`categorieen\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text NOT NULL,
  	\`slug\` text NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`categorieen_name_idx\` ON \`categorieen\` (\`name\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`categorieen_slug_idx\` ON \`categorieen\` (\`slug\`);`)
  await db.run(sql`CREATE INDEX \`categorieen_updated_at_idx\` ON \`categorieen\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`categorieen_created_at_idx\` ON \`categorieen\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`afbeeldingen\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`alt\` text NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`url\` text,
  	\`thumbnail_u_r_l\` text,
  	\`filename\` text,
  	\`mime_type\` text,
  	\`filesize\` numeric,
  	\`width\` numeric,
  	\`height\` numeric
  );
  `)
  await db.run(sql`CREATE INDEX \`afbeeldingen_updated_at_idx\` ON \`afbeeldingen\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`afbeeldingen_created_at_idx\` ON \`afbeeldingen\` (\`created_at\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`afbeeldingen_filename_idx\` ON \`afbeeldingen\` (\`filename\`);`)
  await db.run(sql`CREATE TABLE \`bijlagen\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`title\` text NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`url\` text,
  	\`thumbnail_u_r_l\` text,
  	\`filename\` text,
  	\`mime_type\` text,
  	\`filesize\` numeric,
  	\`width\` numeric,
  	\`height\` numeric
  );
  `)
  await db.run(sql`CREATE INDEX \`bijlagen_updated_at_idx\` ON \`bijlagen\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`bijlagen_created_at_idx\` ON \`bijlagen\` (\`created_at\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`bijlagen_filename_idx\` ON \`bijlagen\` (\`filename\`);`)
  await db.run(sql`CREATE TABLE \`gebruikers_sessions\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`created_at\` text,
  	\`expires_at\` text NOT NULL,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`gebruikers\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`gebruikers_sessions_order_idx\` ON \`gebruikers_sessions\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`gebruikers_sessions_parent_id_idx\` ON \`gebruikers_sessions\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`gebruikers\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text NOT NULL,
  	\`role\` text DEFAULT 'auteur' NOT NULL,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`email\` text NOT NULL,
  	\`reset_password_token\` text,
  	\`reset_password_expiration\` text,
  	\`salt\` text,
  	\`hash\` text,
  	\`reset_password_requested_at\` text,
  	\`login_attempts\` numeric DEFAULT 0,
  	\`lock_until\` text
  );
  `)
  await db.run(sql`CREATE INDEX \`gebruikers_updated_at_idx\` ON \`gebruikers\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`gebruikers_created_at_idx\` ON \`gebruikers\` (\`created_at\`);`)
  await db.run(sql`CREATE UNIQUE INDEX \`gebruikers_email_idx\` ON \`gebruikers\` (\`email\`);`)
  await db.run(sql`CREATE TABLE \`payload_kv\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`key\` text NOT NULL,
  	\`data\` text NOT NULL
  );
  `)
  await db.run(sql`CREATE UNIQUE INDEX \`payload_kv_key_idx\` ON \`payload_kv\` (\`key\`);`)
  await db.run(sql`CREATE TABLE \`payload_jobs_log\` (
  	\`_order\` integer NOT NULL,
  	\`_parent_id\` integer NOT NULL,
  	\`id\` text PRIMARY KEY NOT NULL,
  	\`executed_at\` text NOT NULL,
  	\`completed_at\` text NOT NULL,
  	\`task_slug\` text NOT NULL,
  	\`task_i_d\` text NOT NULL,
  	\`input\` text,
  	\`output\` text,
  	\`state\` text NOT NULL,
  	\`error\` text,
  	FOREIGN KEY (\`_parent_id\`) REFERENCES \`payload_jobs\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_jobs_log_order_idx\` ON \`payload_jobs_log\` (\`_order\`);`)
  await db.run(sql`CREATE INDEX \`payload_jobs_log_parent_id_idx\` ON \`payload_jobs_log\` (\`_parent_id\`);`)
  await db.run(sql`CREATE TABLE \`payload_jobs\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`input\` text,
  	\`completed_at\` text,
  	\`total_tried\` numeric DEFAULT 0,
  	\`has_error\` integer DEFAULT false,
  	\`error\` text,
  	\`task_slug\` text,
  	\`queue\` text DEFAULT 'default',
  	\`wait_until\` text,
  	\`processing\` integer DEFAULT false,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_jobs_completed_at_idx\` ON \`payload_jobs\` (\`completed_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_jobs_total_tried_idx\` ON \`payload_jobs\` (\`total_tried\`);`)
  await db.run(sql`CREATE INDEX \`payload_jobs_has_error_idx\` ON \`payload_jobs\` (\`has_error\`);`)
  await db.run(sql`CREATE INDEX \`payload_jobs_task_slug_idx\` ON \`payload_jobs\` (\`task_slug\`);`)
  await db.run(sql`CREATE INDEX \`payload_jobs_queue_idx\` ON \`payload_jobs\` (\`queue\`);`)
  await db.run(sql`CREATE INDEX \`payload_jobs_wait_until_idx\` ON \`payload_jobs\` (\`wait_until\`);`)
  await db.run(sql`CREATE INDEX \`payload_jobs_processing_idx\` ON \`payload_jobs\` (\`processing\`);`)
  await db.run(sql`CREATE INDEX \`payload_jobs_updated_at_idx\` ON \`payload_jobs\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_jobs_created_at_idx\` ON \`payload_jobs\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`payload_locked_documents\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`global_slug\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_global_slug_idx\` ON \`payload_locked_documents\` (\`global_slug\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_updated_at_idx\` ON \`payload_locked_documents\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_created_at_idx\` ON \`payload_locked_documents\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`payload_locked_documents_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`nieuws_id\` integer,
  	\`categorieen_id\` integer,
  	\`afbeeldingen_id\` integer,
  	\`bijlagen_id\` integer,
  	\`gebruikers_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_locked_documents\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`nieuws_id\`) REFERENCES \`nieuws\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`categorieen_id\`) REFERENCES \`categorieen\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`afbeeldingen_id\`) REFERENCES \`afbeeldingen\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`bijlagen_id\`) REFERENCES \`bijlagen\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`gebruikers_id\`) REFERENCES \`gebruikers\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_order_idx\` ON \`payload_locked_documents_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_parent_idx\` ON \`payload_locked_documents_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_path_idx\` ON \`payload_locked_documents_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_nieuws_id_idx\` ON \`payload_locked_documents_rels\` (\`nieuws_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_categorieen_id_idx\` ON \`payload_locked_documents_rels\` (\`categorieen_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_afbeeldingen_id_idx\` ON \`payload_locked_documents_rels\` (\`afbeeldingen_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_bijlagen_id_idx\` ON \`payload_locked_documents_rels\` (\`bijlagen_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_locked_documents_rels_gebruikers_id_idx\` ON \`payload_locked_documents_rels\` (\`gebruikers_id\`);`)
  await db.run(sql`CREATE TABLE \`payload_preferences\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`key\` text,
  	\`value\` text,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_preferences_key_idx\` ON \`payload_preferences\` (\`key\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_updated_at_idx\` ON \`payload_preferences\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_created_at_idx\` ON \`payload_preferences\` (\`created_at\`);`)
  await db.run(sql`CREATE TABLE \`payload_preferences_rels\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`order\` integer,
  	\`parent_id\` integer NOT NULL,
  	\`path\` text NOT NULL,
  	\`gebruikers_id\` integer,
  	FOREIGN KEY (\`parent_id\`) REFERENCES \`payload_preferences\`(\`id\`) ON UPDATE no action ON DELETE cascade,
  	FOREIGN KEY (\`gebruikers_id\`) REFERENCES \`gebruikers\`(\`id\`) ON UPDATE no action ON DELETE cascade
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_order_idx\` ON \`payload_preferences_rels\` (\`order\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_parent_idx\` ON \`payload_preferences_rels\` (\`parent_id\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_path_idx\` ON \`payload_preferences_rels\` (\`path\`);`)
  await db.run(sql`CREATE INDEX \`payload_preferences_rels_gebruikers_id_idx\` ON \`payload_preferences_rels\` (\`gebruikers_id\`);`)
  await db.run(sql`CREATE TABLE \`payload_migrations\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`name\` text,
  	\`batch\` numeric,
  	\`updated_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL,
  	\`created_at\` text DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')) NOT NULL
  );
  `)
  await db.run(sql`CREATE INDEX \`payload_migrations_updated_at_idx\` ON \`payload_migrations\` (\`updated_at\`);`)
  await db.run(sql`CREATE INDEX \`payload_migrations_created_at_idx\` ON \`payload_migrations\` (\`created_at\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`nieuws\`;`)
  await db.run(sql`DROP TABLE \`nieuws_rels\`;`)
  await db.run(sql`DROP TABLE \`_nieuws_v\`;`)
  await db.run(sql`DROP TABLE \`_nieuws_v_rels\`;`)
  await db.run(sql`DROP TABLE \`categorieen\`;`)
  await db.run(sql`DROP TABLE \`afbeeldingen\`;`)
  await db.run(sql`DROP TABLE \`bijlagen\`;`)
  await db.run(sql`DROP TABLE \`gebruikers_sessions\`;`)
  await db.run(sql`DROP TABLE \`gebruikers\`;`)
  await db.run(sql`DROP TABLE \`payload_kv\`;`)
  await db.run(sql`DROP TABLE \`payload_jobs_log\`;`)
  await db.run(sql`DROP TABLE \`payload_jobs\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents\`;`)
  await db.run(sql`DROP TABLE \`payload_locked_documents_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_preferences\`;`)
  await db.run(sql`DROP TABLE \`payload_preferences_rels\`;`)
  await db.run(sql`DROP TABLE \`payload_migrations\`;`)
}
