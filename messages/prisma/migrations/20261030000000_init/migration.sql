CREATE TABLE "Message" (
  "id" BIGSERIAL NOT NULL,
  "content" TEXT NOT NULL,
  "sender_id_user" BIGINT NOT NULL,
  "receiver_id_user" BIGINT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  "deleted_at" TIMESTAMP(3),
  CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Message_sender_id_user_receiver_id_user_created_at_idx"
  ON "Message"("sender_id_user", "receiver_id_user", "created_at");

CREATE INDEX "Message_receiver_id_user_sender_id_user_created_at_idx"
  ON "Message"("receiver_id_user", "sender_id_user", "created_at");
