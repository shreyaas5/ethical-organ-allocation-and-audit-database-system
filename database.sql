-- MySQL dump 10.13  Distrib 9.6.0, for macos26.3 (arm64)
--
-- Host: localhost    Database: organ_allocation
-- ------------------------------------------------------
-- Server version	9.6.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
SET @MYSQLDUMP_TEMP_LOG_BIN = @@SESSION.SQL_LOG_BIN;
SET @@SESSION.SQL_LOG_BIN= 0;

--
-- GTID state at the beginning of the backup 
--

SET @@GLOBAL.GTID_PURGED=/*!80000 '+'*/ 'faad4afc-4343-11f1-b4f8-de7dd8c55147:1-120';

--
-- Table structure for table `Allocation_Record`
--

DROP TABLE IF EXISTS `Allocation_Record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Allocation_Record` (
  `Allocation_ID` int NOT NULL AUTO_INCREMENT,
  `Organ_ID` int DEFAULT NULL,
  `Recipient_ID` int DEFAULT NULL,
  `Allocation_Date` datetime DEFAULT NULL,
  `Priority_Score` int DEFAULT NULL,
  PRIMARY KEY (`Allocation_ID`),
  KEY `Organ_ID` (`Organ_ID`),
  KEY `Recipient_ID` (`Recipient_ID`),
  CONSTRAINT `allocation_record_ibfk_1` FOREIGN KEY (`Organ_ID`) REFERENCES `Organ` (`Organ_ID`),
  CONSTRAINT `allocation_record_ibfk_2` FOREIGN KEY (`Recipient_ID`) REFERENCES `Recipient` (`Recipient_ID`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Allocation_Record`
--

LOCK TABLES `Allocation_Record` WRITE;
/*!40000 ALTER TABLE `Allocation_Record` DISABLE KEYS */;
INSERT INTO `Allocation_Record` VALUES (1,1,1,'2026-05-01 23:47:31',145),(2,3,2,'2026-05-01 23:47:31',170),(3,2,3,'2026-05-01 23:47:31',110);
/*!40000 ALTER TABLE `Allocation_Record` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `Prevent_Duplicate_Allocation` BEFORE INSERT ON `allocation_record` FOR EACH ROW BEGIN
            DECLARE organ_status VARCHAR(20);
            SELECT Availability_Status INTO organ_status FROM Organ WHERE Organ_ID = NEW.Organ_ID;
            
            IF organ_status = 'Allocated' THEN
                SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Error: This organ has already been allocated!';
            END IF;
        END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `after_allocation` AFTER INSERT ON `allocation_record` FOR EACH ROW BEGIN
    INSERT INTO Audit_Log
    (Allocation_ID, Action_Type, Timestamp, Outcome, Remarks)
    VALUES
    (NEW.Allocation_ID, 'Allocation', NOW(), 'Success', 'Organ allocated successfully');
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `Audit_Log`
--

DROP TABLE IF EXISTS `Audit_Log`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Audit_Log` (
  `Log_ID` int NOT NULL AUTO_INCREMENT,
  `Allocation_ID` int DEFAULT NULL,
  `Action_Type` varchar(50) DEFAULT NULL,
  `Timestamp` datetime DEFAULT NULL,
  `Outcome` varchar(20) DEFAULT NULL,
  `Remarks` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`Log_ID`),
  KEY `Allocation_ID` (`Allocation_ID`),
  CONSTRAINT `audit_log_ibfk_1` FOREIGN KEY (`Allocation_ID`) REFERENCES `Allocation_Record` (`Allocation_ID`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Audit_Log`
--

LOCK TABLES `Audit_Log` WRITE;
/*!40000 ALTER TABLE `Audit_Log` DISABLE KEYS */;
INSERT INTO `Audit_Log` VALUES (1,1,'Allocation','2026-05-01 23:47:31','Success','Organ allocated successfully'),(2,2,'Allocation','2026-05-01 23:47:31','Success','Organ allocated successfully'),(3,3,'Allocation','2026-05-01 23:47:31','Success','Organ allocated successfully');
/*!40000 ALTER TABLE `Audit_Log` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `audit_report_view`
--

DROP TABLE IF EXISTS `audit_report_view`;
/*!50001 DROP VIEW IF EXISTS `audit_report_view`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `audit_report_view` AS SELECT 
 1 AS `Log_ID`,
 1 AS `Allocation_ID`,
 1 AS `Action_Type`,
 1 AS `Timestamp`,
 1 AS `Outcome`,
 1 AS `Remarks`*/;
SET character_set_client = @saved_cs_client;

--
-- Table structure for table `Donor`
--

DROP TABLE IF EXISTS `Donor`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Donor` (
  `Donor_ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) DEFAULT NULL,
  `Age` int DEFAULT NULL,
  `Blood_Group` varchar(5) DEFAULT NULL,
  `Contact_Details` varchar(100) DEFAULT NULL,
  `Donation_Status` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`Donor_ID`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Donor`
--

LOCK TABLES `Donor` WRITE;
/*!40000 ALTER TABLE `Donor` DISABLE KEYS */;
INSERT INTO `Donor` VALUES (1,'James Wilson',45,'O+','james.w@email.com','Active'),(2,'Sarah Connor',34,'A-','sarah.c@email.com','Active'),(3,'Robert Downey',55,'B+','robert.d@email.com','Active'),(4,'Emily Blunt',41,'AB+','emily.b@email.com','Active'),(5,'Tom Hardy',47,'O-','tom.h@email.com','Active');
/*!40000 ALTER TABLE `Donor` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Organ`
--

DROP TABLE IF EXISTS `Organ`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Organ` (
  `Organ_ID` int NOT NULL AUTO_INCREMENT,
  `Organ_Type` varchar(50) DEFAULT NULL,
  `Donor_ID` int DEFAULT NULL,
  `Availability_Status` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`Organ_ID`),
  KEY `Donor_ID` (`Donor_ID`),
  CONSTRAINT `organ_ibfk_1` FOREIGN KEY (`Donor_ID`) REFERENCES `Donor` (`Donor_ID`),
  CONSTRAINT `chk_status` CHECK ((`Availability_Status` in (_utf8mb4'Available',_utf8mb4'Allocated')))
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Organ`
--

LOCK TABLES `Organ` WRITE;
/*!40000 ALTER TABLE `Organ` DISABLE KEYS */;
INSERT INTO `Organ` VALUES (1,'Kidney',1,'Allocated'),(2,'Liver',1,'Allocated'),(3,'Heart',2,'Allocated'),(4,'Kidney',3,'Available'),(5,'Cornea',3,'Available'),(6,'Lung',4,'Available'),(7,'Pancreas',5,'Available'),(8,'Kidney',5,'Available');
/*!40000 ALTER TABLE `Organ` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Recipient`
--

DROP TABLE IF EXISTS `Recipient`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Recipient` (
  `Recipient_ID` int NOT NULL AUTO_INCREMENT,
  `Name` varchar(100) DEFAULT NULL,
  `Age` int DEFAULT NULL,
  `Blood_Group` varchar(5) DEFAULT NULL,
  `Urgency_Level` varchar(20) DEFAULT NULL,
  PRIMARY KEY (`Recipient_ID`),
  CONSTRAINT `chk_urgency` CHECK ((`Urgency_Level` in (_utf8mb4'Low',_utf8mb4'Medium',_utf8mb4'High')))
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Recipient`
--

LOCK TABLES `Recipient` WRITE;
/*!40000 ALTER TABLE `Recipient` DISABLE KEYS */;
INSERT INTO `Recipient` VALUES (1,'Michael Scott',50,'O+','High'),(2,'Jim Halpert',30,'A-','Medium'),(3,'Pam Beesly',28,'B+','High'),(4,'Dwight Schrute',40,'AB+','Low'),(5,'Angela Martin',35,'O-','High'),(6,'Kevin Malone',42,'AB-','Medium'),(7,'Stanley Hudson',55,'B-','High');
/*!40000 ALTER TABLE `Recipient` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `Waiting_List`
--

DROP TABLE IF EXISTS `Waiting_List`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `Waiting_List` (
  `List_ID` int NOT NULL AUTO_INCREMENT,
  `Recipient_ID` int DEFAULT NULL,
  `Organ_Type` varchar(50) DEFAULT NULL,
  `Waiting_Time` int DEFAULT NULL,
  PRIMARY KEY (`List_ID`),
  KEY `Recipient_ID` (`Recipient_ID`),
  CONSTRAINT `waiting_list_ibfk_1` FOREIGN KEY (`Recipient_ID`) REFERENCES `Recipient` (`Recipient_ID`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Waiting_List`
--

LOCK TABLES `Waiting_List` WRITE;
/*!40000 ALTER TABLE `Waiting_List` DISABLE KEYS */;
INSERT INTO `Waiting_List` VALUES (4,4,'Kidney',5),(5,5,'Cornea',60),(6,6,'Lung',30),(7,7,'Pancreas',90);
/*!40000 ALTER TABLE `Waiting_List` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'organ_allocation'
--
/*!50003 DROP FUNCTION IF EXISTS `Calculate_Priority` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`root`@`localhost` FUNCTION `Calculate_Priority`(
    urgency VARCHAR(20),
    waiting INT
) RETURNS int
    DETERMINISTIC
BEGIN
    DECLARE score INT;

    SET score = waiting;

    IF urgency = 'High' THEN
        SET score = score + 100;
    ELSEIF urgency = 'Medium' THEN
        SET score = score + 50;
    END IF;

    RETURN score;
END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `Allocate_Organ` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`root`@`localhost` PROCEDURE `Allocate_Organ`(IN organ_type_param VARCHAR(50))
BEGIN

        proc_end: BEGIN

            -- DECLARATIONS
            DECLARE done INT DEFAULT 0;

            DECLARE r_id INT;
            DECLARE urgency VARCHAR(20);
            DECLARE waiting INT;
            DECLARE r_bg VARCHAR(5);

            DECLARE best_id INT DEFAULT NULL;
            DECLARE best_score INT DEFAULT -1;
            DECLARE score INT;

            DECLARE v_organ_id INT DEFAULT NULL;
            DECLARE donor_bg VARCHAR(5);

            -- Cursor
            DECLARE cur CURSOR FOR
                SELECT r.Recipient_ID, r.Urgency_Level, w.Waiting_Time, r.Blood_Group
                FROM Recipient r
                JOIN Waiting_List w ON r.Recipient_ID = w.Recipient_ID
                WHERE LOWER(TRIM(w.Organ_Type)) = LOWER(TRIM(organ_type_param))
                AND r.Recipient_ID NOT IN (
                    SELECT Recipient_ID FROM Allocation_Record
                );

            DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1;

            START TRANSACTION;

            -- STEP 1: GET ORGAN
            SELECT Organ_ID INTO v_organ_id
            FROM Organ
            WHERE LOWER(TRIM(Organ_Type)) = LOWER(TRIM(organ_type_param))
              AND LOWER(TRIM(Availability_Status)) = 'available'
            LIMIT 1;

            -- NO ORGAN
            IF v_organ_id IS NULL THEN
                
                ROLLBACK;

                INSERT INTO Audit_Log
                (Allocation_ID, Action_Type, Timestamp, Outcome, Remarks)
                VALUES
                (NULL, 'Allocation Attempt', NOW(), 'Failed', 'No available organ');

                LEAVE proc_end;

            END IF;

            -- STEP 2: DONOR BLOOD GROUP
            SELECT d.Blood_Group INTO donor_bg
            FROM Donor d
            JOIN Organ o ON d.Donor_ID = o.Donor_ID
            WHERE o.Organ_ID = v_organ_id;

            -- STEP 3: FIND RECIPIENT
            SET done = 0;
            OPEN cur;

            loop1: LOOP
                FETCH cur INTO r_id, urgency, waiting, r_bg;

                IF done THEN
                    LEAVE loop1;
                END IF;

                IF (
                    donor_bg = 'O+' OR
                    r_bg = donor_bg OR
                    (donor_bg = 'A+' AND r_bg = 'AB+') OR
                    (donor_bg = 'B+' AND r_bg = 'AB+')
                ) THEN

                    SET score = Calculate_Priority(urgency, waiting);

                    IF score > best_score THEN
                        SET best_score = score;
                        SET best_id = r_id;
                    END IF;

                END IF;

            END LOOP;

            CLOSE cur;

            -- STEP 4: ALLOCATE OR FAIL
            IF best_id IS NOT NULL THEN

                INSERT INTO Allocation_Record
                (Organ_ID, Recipient_ID, Allocation_Date, Priority_Score)
                VALUES (v_organ_id, best_id, NOW(), best_score);

                UPDATE Organ
                SET Availability_Status = 'Allocated'
                WHERE Organ_ID = v_organ_id;
                
                -- NEW: Remove from waiting list
                DELETE FROM Waiting_List WHERE Recipient_ID = best_id;

                COMMIT;

            ELSE

                ROLLBACK;

                INSERT INTO Audit_Log
                (Allocation_ID, Action_Type, Timestamp, Outcome, Remarks)
                VALUES
                (NULL, 'Allocation Attempt', NOW(), 'Failed', 'No compatible recipient');

            END IF;

        END proc_end;

        END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 DROP PROCEDURE IF EXISTS `Generate_Monthly_Summary` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`root`@`localhost` PROCEDURE `Generate_Monthly_Summary`()
BEGIN
            DECLARE done INT DEFAULT FALSE;
            DECLARE current_organ VARCHAR(50);
            DECLARE total_allocations INT DEFAULT 0;
            
            DECLARE report_cursor CURSOR FOR SELECT Organ_Type FROM Organ WHERE Availability_Status = 'Allocated';
            DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

            OPEN report_cursor;
            
            read_loop: LOOP
                FETCH report_cursor INTO current_organ;
                IF done THEN
                    LEAVE read_loop;
                END IF;
                SET total_allocations = total_allocations + 1;
            END LOOP;

            CLOSE report_cursor;
            SELECT total_allocations AS 'Total_Successful_Allocations_This_Month';
        END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Final view structure for view `audit_report_view`
--

/*!50001 DROP VIEW IF EXISTS `audit_report_view`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_0900_ai_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `audit_report_view` AS select `audit_log`.`Log_ID` AS `Log_ID`,`audit_log`.`Allocation_ID` AS `Allocation_ID`,`audit_log`.`Action_Type` AS `Action_Type`,`audit_log`.`Timestamp` AS `Timestamp`,`audit_log`.`Outcome` AS `Outcome`,`audit_log`.`Remarks` AS `Remarks` from `audit_log` order by `audit_log`.`Timestamp` desc */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
SET @@SESSION.SQL_LOG_BIN = @MYSQLDUMP_TEMP_LOG_BIN;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-05-02  0:47:40
