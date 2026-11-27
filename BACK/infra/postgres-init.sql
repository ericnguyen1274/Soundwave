-- Sprint 0: bang outbox_events toi thieu, chi de Debezium connector co the
-- dang ky va bat dau CDC thanh cong. Chua co gi ghi vao day - "outbox event
-- that" (SongUploaded, SongLiked...) se duoc Song Service / Social Service
-- ghi that trong cung 1 transaction voi bang nghiep vu, tu Sprint 2 tro di.

CREATE TABLE IF NOT EXISTS outbox_events (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    aggregatetype  VARCHAR(255) NOT NULL,
    aggregateid    VARCHAR(255) NOT NULL,
    type           VARCHAR(255) NOT NULL,
    payload        JSONB NOT NULL,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE outbox_events IS
  'Outbox pattern: moi service ghi event vao day trong cung transaction voi bang nghiep vu. Debezium doc bang nay qua logical replication va day len Kafka topic tuong ung (Event Router SMT, cau hinh tu Sprint 2).';
