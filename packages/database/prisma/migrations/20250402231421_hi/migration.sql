-- CreateTable
CREATE TABLE "Employee" (
    "eid" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "dept" TEXT NOT NULL,

    CONSTRAINT "Employee_pkey" PRIMARY KEY ("eid")
);

-- CreateTable
CREATE TABLE "MedicalServiceRequest" (
    "requestID" SERIAL NOT NULL,
    "device" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "reason" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "email" TEXT NOT NULL,
    "employeeId" INTEGER NOT NULL,

    CONSTRAINT "MedicalServiceRequest_pkey" PRIMARY KEY ("requestID")
);

-- CreateTable
CREATE TABLE "Score" (
    "id" SERIAL NOT NULL,
    "time" TIMESTAMP(3) NOT NULL,
    "score" INTEGER NOT NULL,

    CONSTRAINT "Score_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "MedicalServiceRequest" ADD CONSTRAINT "MedicalServiceRequest_employeeId_fkey" FOREIGN KEY ("employeeId") REFERENCES "Employee"("eid") ON DELETE RESTRICT ON UPDATE CASCADE;
