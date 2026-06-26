ALTER TABLE "Order"
ADD COLUMN "razorpayOrderId" TEXT,
ADD COLUMN "razorpayPaymentId" TEXT,
ADD COLUMN "razorpaySignature" TEXT;

CREATE INDEX "Order_razorpayOrderId_idx" ON "Order"("razorpayOrderId");
