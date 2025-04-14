/*
  Warnings:

  - You are about to drop the `MedicalServiceRequest` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Score` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `email` to the `Employee` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "MedicalServiceRequest" DROP CONSTRAINT "MedicalServiceRequest_employeeId_fkey";

-- AlterTable
ALTER TABLE "Employee" ADD COLUMN     "email" TEXT NOT NULL;

-- DropTable
DROP TABLE "MedicalServiceRequest";

-- DropTable
DROP TABLE "Score";

-- CreateTable
CREATE TABLE "ServiceRequest" (
    "requestID" SERIAL NOT NULL,
    "priority" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "comments" TEXT NOT NULL,
    "employeeID" INTEGER NOT NULL,

    CONSTRAINT "ServiceRequest_pkey" PRIMARY KEY ("requestID")
);

-- CreateTable
CREATE TABLE "EquipmentRequest" (
    "id" INTEGER NOT NULL,
    "device" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,

    CONSTRAINT "EquipmentRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TransportationRequest" (
    "id" INTEGER NOT NULL,
    "method" TEXT NOT NULL,
    "numPatients" INTEGER NOT NULL,

    CONSTRAINT "TransportationRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MaintenanceRequest" (
    "id" INTEGER NOT NULL,
    "equipment" TEXT NOT NULL,
    "lastFixed" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MaintenanceRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InterpreterRequest" (
    "id" INTEGER NOT NULL,
    "language" TEXT NOT NULL,
    "commMode" TEXT NOT NULL,

    CONSTRAINT "InterpreterRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Directory" (
    "deptName" TEXT NOT NULL,
    "building" TEXT NOT NULL,
    "floor" INTEGER NOT NULL,
    "room" INTEGER NOT NULL,

    CONSTRAINT "Directory_pkey" PRIMARY KEY ("deptName")
);

-- AddForeignKey
ALTER TABLE "ServiceRequest" ADD CONSTRAINT "ServiceRequest_employeeID_fkey" FOREIGN KEY ("employeeID") REFERENCES "Employee"("eid") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EquipmentRequest" ADD CONSTRAINT "EquipmentRequest_id_fkey" FOREIGN KEY ("id") REFERENCES "ServiceRequest"("requestID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TransportationRequest" ADD CONSTRAINT "TransportationRequest_id_fkey" FOREIGN KEY ("id") REFERENCES "ServiceRequest"("requestID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MaintenanceRequest" ADD CONSTRAINT "MaintenanceRequest_id_fkey" FOREIGN KEY ("id") REFERENCES "ServiceRequest"("requestID") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InterpreterRequest" ADD CONSTRAINT "InterpreterRequest_id_fkey" FOREIGN KEY ("id") REFERENCES "ServiceRequest"("requestID") ON DELETE CASCADE ON UPDATE CASCADE;
