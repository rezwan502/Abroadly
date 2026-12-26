CREATE TABLE IF NOT EXISTS owner_profile (
    id              INT PRIMARY KEY CHECK (id = 1),
    google_sub      VARCHAR(128) NOT NULL UNIQUE,
    email           VARCHAR(255) NOT NULL UNIQUE,
    name            VARCHAR(120) NOT NULL,
    initials        VARCHAR(4)   NOT NULL,
    picture_url     VARCHAR(512),
    cycle_label     VARCHAR(120) NOT NULL DEFAULT 'Fall 2027 · Graduate Admissions Cycle',
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    last_login_at   TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS universities (
    id              UUID PRIMARY KEY,
    code            VARCHAR(12)  NOT NULL,
    name            VARCHAR(200) NOT NULL,
    city            VARCHAR(120) NOT NULL,
    country         VARCHAR(120) NOT NULL,
    qs_rank         VARCHAR(40),
    status          VARCHAR(32)  NOT NULL,
    programs_json   TEXT         NOT NULL DEFAULT '[]',
    department      VARCHAR(200) NOT NULL,
    professor_name  VARCHAR(160) NOT NULL DEFAULT '',
    professor_lab   VARCHAR(200) NOT NULL DEFAULT '',
    professor_email VARCHAR(255) NOT NULL DEFAULT '',
    recruiting      BOOLEAN      NOT NULL DEFAULT FALSE,
    deadline        DATE         NOT NULL,
    website         VARCHAR(512),
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS professors (
    id              UUID PRIMARY KEY,
    initials        VARCHAR(4)   NOT NULL,
    name            VARCHAR(160) NOT NULL,
    title           VARCHAR(160) NOT NULL DEFAULT '',
    university      VARCHAR(200) NOT NULL,
    department      VARCHAR(200) NOT NULL DEFAULT '',
    lab             VARCHAR(200) NOT NULL DEFAULT '',
    email           VARCHAR(255) NOT NULL,
    tags_json       TEXT         NOT NULL DEFAULT '[]',
    scholar_url     VARCHAR(512),
    profile_url     VARCHAR(512),
    status          VARCHAR(32)  NOT NULL,
    recruiting      BOOLEAN      NOT NULL DEFAULT FALSE,
    deadline        DATE         NOT NULL,
    attached_file   VARCHAR(255) NOT NULL DEFAULT 'None',
    sent_summary    VARCHAR(500) NOT NULL DEFAULT '',
    feedback        TEXT         NOT NULL DEFAULT '',
    last_updated    DATE         NOT NULL,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS outreach_logs (
    id               UUID PRIMARY KEY,
    professor_id     UUID         NOT NULL REFERENCES professors(id) ON DELETE CASCADE,
    log_date         DATE         NOT NULL,
    subject          VARCHAR(300) NOT NULL,
    body             TEXT         NOT NULL,
    attachments_json TEXT         NOT NULL DEFAULT '[]',
    kind             VARCHAR(16)  NOT NULL,
    created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_outreach_logs_prof ON outreach_logs(professor_id);

CREATE TABLE IF NOT EXISTS applications (
    id              UUID PRIMARY KEY,
    university      VARCHAR(200) NOT NULL,
    program         VARCHAR(200) NOT NULL,
    department      VARCHAR(200) NOT NULL DEFAULT '',
    degree_type     VARCHAR(16)  NOT NULL,
    professor_name  VARCHAR(160) NOT NULL DEFAULT '',
    professor_lab   VARCHAR(200) NOT NULL DEFAULT '',
    professor_email VARCHAR(255) NOT NULL DEFAULT '',
    professor_id    UUID REFERENCES professors(id) ON DELETE SET NULL,
    stage           VARCHAR(32)  NOT NULL,
    deadline        DATE         NOT NULL,
    next_step       VARCHAR(255) NOT NULL DEFAULT '',
    milestone       VARCHAR(255) NOT NULL DEFAULT '',
    portal_url      VARCHAR(512),
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS documents (
    id                UUID PRIMARY KEY,
    title             VARCHAR(200) NOT NULL,
    filename          VARCHAR(255) NOT NULL,
    category          VARCHAR(64)  NOT NULL DEFAULT 'Other',
    description       VARCHAR(500) NOT NULL DEFAULT '',
    version           VARCHAR(32)  NOT NULL DEFAULT 'v1.0',
    target_scope      VARCHAR(160) NOT NULL DEFAULT 'All Universities',
    size_bytes        BIGINT       NOT NULL DEFAULT 0,
    size_label        VARCHAR(32)  NOT NULL DEFAULT 'Template',
    mime_type         VARCHAR(128),
    status            VARCHAR(32)  NOT NULL,
    storage_provider  VARCHAR(24)  NOT NULL DEFAULT 'none',
    storage_key       VARCHAR(255),
    has_uploaded_file BOOLEAN      NOT NULL DEFAULT FALSE,
    updated_at        DATE         NOT NULL,
    created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS document_blobs (
    document_id UUID PRIMARY KEY REFERENCES documents(id) ON DELETE CASCADE,
    data        BYTEA NOT NULL,
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS recommenders (
    id          UUID PRIMARY KEY,
    name        VARCHAR(160) NOT NULL,
    role        VARCHAR(200) NOT NULL DEFAULT '',
    email       VARCHAR(255) NOT NULL DEFAULT '',
    sent_count  INT          NOT NULL DEFAULT 0,
    total_count INT          NOT NULL DEFAULT 5,
    note        VARCHAR(500) NOT NULL DEFAULT '',
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_rec_counts CHECK (sent_count >= 0 AND total_count >= 1 AND sent_count <= total_count)
);

CREATE TABLE IF NOT EXISTS custom_deadlines (
    id         UUID PRIMARY KEY,
    title      VARCHAR(200) NOT NULL,
    subtitle   VARCHAR(300) NOT NULL DEFAULT '',
    due_date   DATE         NOT NULL,
    completed  BOOLEAN      NOT NULL DEFAULT FALSE,
    category   VARCHAR(32)  NOT NULL,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS mail_drafts (
    professor_id     UUID PRIMARY KEY REFERENCES professors(id) ON DELETE CASCADE,
    template         VARCHAR(24)  NOT NULL,
    subject          VARCHAR(300) NOT NULL DEFAULT '',
    body             TEXT         NOT NULL DEFAULT '',
    attachments_json TEXT         NOT NULL DEFAULT '[]',
    set_reminder     BOOLEAN      NOT NULL DEFAULT TRUE,
    saved_at         TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
