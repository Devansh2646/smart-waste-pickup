DROP DATABASE IF EXISTS waste_management;
CREATE DATABASE waste_management;
USE waste_management;

SET SQL_SAFE_UPDATES = 0;

CREATE TABLE SOCIETY (
    Society_ID INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(100) NOT NULL,
    Address VARCHAR(255) NOT NULL,
    City VARCHAR(50) NOT NULL,
    Total_Points INT DEFAULT 0
);

CREATE TABLE RESIDENT (
    Resident_ID INT PRIMARY KEY AUTO_INCREMENT,
    Society_ID INT NOT NULL,
    First_Name VARCHAR(50) NOT NULL,
    Last_Name VARCHAR(50) NOT NULL,
    Apartment_Number VARCHAR(20) NOT NULL,
    Email VARCHAR(100) UNIQUE NOT NULL,
    Phone VARCHAR(15) NOT NULL,
    FOREIGN KEY (Society_ID) REFERENCES SOCIETY(Society_ID) ON DELETE RESTRICT
);

CREATE TABLE COLLECTOR (
    Collector_ID INT PRIMARY KEY AUTO_INCREMENT,
    First_Name VARCHAR(50) NOT NULL,
    Last_Name VARCHAR(50) NOT NULL,
    Phone VARCHAR(15) NOT NULL,
    Vehicle_Number VARCHAR(20) NOT NULL
);

CREATE TABLE WASTE_CATEGORY (
    Category_ID INT PRIMARY KEY AUTO_INCREMENT,
    Name VARCHAR(50) NOT NULL,
    Description VARCHAR(255)
);

CREATE TABLE PICKUP_REQUEST (
    Request_ID INT PRIMARY KEY AUTO_INCREMENT,
    Resident_ID INT NOT NULL,
    Category_ID INT NOT NULL,
    Request_Date DATE NOT NULL,
    Status VARCHAR(20) DEFAULT 'Pending' CHECK (Status IN ('Pending', 'Assigned', 'Completed', 'Cancelled')),
    FOREIGN KEY (Resident_ID) REFERENCES RESIDENT(Resident_ID) ON DELETE CASCADE,
    FOREIGN KEY (Category_ID) REFERENCES WASTE_CATEGORY(Category_ID) ON DELETE RESTRICT
);

CREATE TABLE COLLECTOR_ASSIGNMENT (
    Assignment_ID INT PRIMARY KEY AUTO_INCREMENT,
    Request_ID INT NOT NULL UNIQUE,
    Collector_ID INT NOT NULL,
    Assignment_Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (Request_ID) REFERENCES PICKUP_REQUEST(Request_ID) ON DELETE CASCADE,
    FOREIGN KEY (Collector_ID) REFERENCES COLLECTOR(Collector_ID) ON DELETE RESTRICT
);

CREATE TABLE VERIFICATION_RECORD (
    Verification_ID INT PRIMARY KEY AUTO_INCREMENT,
    Request_ID INT NOT NULL UNIQUE,
    Verification_Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    Segregation_Status VARCHAR(20) NOT NULL CHECK (Segregation_Status IN ('Proper', 'Improper')),
    Notes VARCHAR(255),
    FOREIGN KEY (Request_ID) REFERENCES PICKUP_REQUEST(Request_ID) ON DELETE CASCADE
);

CREATE TABLE REWARD_ACCOUNT (
    Account_ID INT PRIMARY KEY AUTO_INCREMENT,
    Resident_ID INT NOT NULL UNIQUE,
    Total_Points INT DEFAULT 0,
    FOREIGN KEY (Resident_ID) REFERENCES RESIDENT(Resident_ID) ON DELETE CASCADE
);

CREATE TABLE POINT_TRANSACTION (
    Transaction_ID INT PRIMARY KEY AUTO_INCREMENT,
    Account_ID INT NOT NULL,
    Points INT NOT NULL,
    Transaction_Date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    Reason VARCHAR(255),
    FOREIGN KEY (Account_ID) REFERENCES REWARD_ACCOUNT(Account_ID) ON DELETE CASCADE
);

CREATE TABLE LEADERBOARD (
    Leaderboard_ID INT PRIMARY KEY AUTO_INCREMENT,
    Society_ID INT NOT NULL UNIQUE,
    Rank_Position INT,
    Last_Updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (Society_ID) REFERENCES SOCIETY(Society_ID) ON DELETE CASCADE
);

DELIMITER //

CREATE TRIGGER After_Verification_Insert
AFTER INSERT ON VERIFICATION_RECORD
FOR EACH ROW
BEGIN
    DECLARE res_id INT;
    DECLARE acc_id INT;

    SELECT r.Resident_ID INTO res_id
    FROM PICKUP_REQUEST pr
    JOIN RESIDENT r ON pr.Resident_ID = r.Resident_ID
    WHERE pr.Request_ID = NEW.Request_ID;

    SELECT Account_ID INTO acc_id
    FROM REWARD_ACCOUNT
    WHERE Resident_ID = res_id;

    IF NEW.Segregation_Status = 'Proper' THEN
        UPDATE REWARD_ACCOUNT SET Total_Points = Total_Points + 10 WHERE Account_ID = acc_id;
        INSERT INTO POINT_TRANSACTION (Account_ID, Points, Reason) VALUES (acc_id, 10, 'Proper Segregation Reward');
    ELSEIF NEW.Segregation_Status = 'Improper' THEN
        UPDATE REWARD_ACCOUNT SET Total_Points = Total_Points - 5 WHERE Account_ID = acc_id;
        INSERT INTO POINT_TRANSACTION (Account_ID, Points, Reason) VALUES (acc_id, -5, 'Improper Segregation Penalty');
    END IF;

    UPDATE PICKUP_REQUEST SET Status = 'Completed' WHERE Request_ID = NEW.Request_ID;
END //

CREATE TRIGGER Prevent_Invalid_Pickup_Status
BEFORE UPDATE ON PICKUP_REQUEST
FOR EACH ROW
BEGIN
    IF OLD.Status = 'Completed' AND NEW.Status != 'Completed' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Validation Error: Cannot change status of an already completed pickup request.';
    END IF;
END //

DELIMITER ;

DELIMITER //

CREATE PROCEDURE Assign_Collector(IN p_request_id INT, IN p_collector_id INT)
BEGIN
    DECLARE v_status VARCHAR(20);

    SELECT Status INTO v_status FROM PICKUP_REQUEST WHERE Request_ID = p_request_id;

    IF v_status = 'Pending' THEN
        INSERT INTO COLLECTOR_ASSIGNMENT (Request_ID, Collector_ID) VALUES (p_request_id, p_collector_id);
        UPDATE PICKUP_REQUEST SET Status = 'Assigned' WHERE Request_ID = p_request_id;
    ELSE
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Assignment Error: Pickup request is not in Pending status.';
    END IF;
END //

CREATE PROCEDURE Update_Leaderboard()
BEGIN
    UPDATE SOCIETY s
    SET Total_Points = (
        SELECT COALESCE(SUM(ra.Total_Points), 0)
        FROM RESIDENT r
        JOIN REWARD_ACCOUNT ra ON r.Resident_ID = ra.Resident_ID
        WHERE r.Society_ID = s.Society_ID
    );

    DELETE FROM LEADERBOARD;

    INSERT INTO LEADERBOARD (Society_ID, Rank_Position)
    SELECT Society_ID, ROW_NUMBER() OVER (ORDER BY Total_Points DESC)
    FROM SOCIETY;
END //

DELIMITER ;

DELIMITER //

CREATE PROCEDURE Process_Verification_Transaction(
    IN p_request_id INT,
    IN p_status VARCHAR(20),
    IN p_notes VARCHAR(255)
)
BEGIN
    DECLARE exit handler for sqlexception
    BEGIN
        ROLLBACK;
        SELECT 'Transaction Failed: Changes Rolled Back' AS Status;
    END;

    START TRANSACTION;

    INSERT INTO VERIFICATION_RECORD (Request_ID, Segregation_Status, Notes)
    VALUES (p_request_id, p_status, p_notes);

    SAVEPOINT after_verification;

    CALL Update_Leaderboard();

    COMMIT;
    SELECT 'Transaction Successful: Verification, Rewards, and Leaderboard Updated' AS Status;
END //

DELIMITER ;

INSERT INTO SOCIETY (Name, Address, City) VALUES
('Green Valley', '123 Elm St', 'Springfield'),
('Sunset Apartments', '456 Oak St', 'Springfield'),
('Lakeview Complex', '789 Pine St', 'Shelbyville'),
('Hilltop Residences', '101 Maple Ave', 'Shelbyville'),
('Downtown Towers', '202 Main St', 'Capital City');

INSERT INTO RESIDENT (Society_ID, First_Name, Last_Name, Apartment_Number, Email, Phone) VALUES
(1, 'Alice', 'Smith', '101A', 'alice@email.com', '555-0101'),
(1, 'Bob', 'Jones', '102B', 'bob@email.com', '555-0102'),
(2, 'Charlie', 'Brown', '205', 'charlie@email.com', '555-0103'),
(3, 'Diana', 'Prince', '304', 'diana@email.com', '555-0104'),
(4, 'Eve', 'Davis', '401', 'eve@email.com', '555-0105');

INSERT INTO REWARD_ACCOUNT (Resident_ID, Total_Points) VALUES
(1, 0), (2, 0), (3, 0), (4, 0), (5, 0);

INSERT INTO COLLECTOR (First_Name, Last_Name, Phone, Vehicle_Number) VALUES
('Tom', 'Hardy', '555-0201', 'TRK-1001'),
('Sarah', 'Connor', '555-0202', 'TRK-1002'),
('John', 'Wick', '555-0203', 'TRK-1003'),
('Jane', 'Doe', '555-0204', 'TRK-1004'),
('Mike', 'Ross', '555-0205', 'TRK-1005');

INSERT INTO WASTE_CATEGORY (Name, Description) VALUES
('Dry', 'Paper, plastic, glass, metal'),
('Wet', 'Food waste, organic matter'),
('Hazardous', 'Batteries, chemicals, paint'),
('E-Waste', 'Electronics, cables, old appliances');

INSERT INTO PICKUP_REQUEST (Resident_ID, Category_ID, Request_Date, Status) VALUES
(1, 1, '2023-10-01', 'Assigned'),
(2, 2, '2023-10-02', 'Assigned'),
(3, 1, '2023-10-03', 'Assigned'),
(4, 3, '2023-10-04', 'Pending'),
(5, 4, '2023-10-05', 'Pending');

INSERT INTO COLLECTOR_ASSIGNMENT (Request_ID, Collector_ID) VALUES
(1, 1),
(2, 2),
(3, 3);

INSERT INTO VERIFICATION_RECORD (Request_ID, Segregation_Status, Notes) VALUES
(1, 'Proper', 'Well segregated dry waste'),
(2, 'Improper', 'Mixed plastics with wet waste'),
(3, 'Proper', 'Clean cardboard boxes');

CALL Update_Leaderboard();

CREATE VIEW Top_Residents_View AS
SELECT
    r.Resident_ID,
    r.First_Name,
    r.Last_Name,
    s.Name AS Society_Name,
    ra.Total_Points
FROM RESIDENT r
JOIN REWARD_ACCOUNT ra ON r.Resident_ID = ra.Resident_ID
JOIN SOCIETY s ON r.Society_ID = s.Society_ID
ORDER BY ra.Total_Points DESC;

CREATE VIEW Society_Leaderboard_View AS
SELECT
    l.Rank_Position,
    s.Name AS Society_Name,
    s.City,
    s.Total_Points
FROM LEADERBOARD l
JOIN SOCIETY s ON l.Society_ID = s.Society_ID
ORDER BY l.Rank_Position ASC;

SELECT
    pr.Request_ID,
    pr.Request_Date,
    pr.Status,
    wc.Name AS Category,
    r.First_Name,
    r.Last_Name,
    s.Name AS Society_Name
FROM PICKUP_REQUEST pr
JOIN RESIDENT r ON pr.Resident_ID = r.Resident_ID
JOIN SOCIETY s ON r.Society_ID = s.Society_ID
JOIN WASTE_CATEGORY wc ON pr.Category_ID = wc.Category_ID;

SELECT
    s.Name AS Society_Name,
    SUM(pt.Points) AS Monthly_Points
FROM SOCIETY s
JOIN RESIDENT r ON s.Society_ID = r.Society_ID
JOIN REWARD_ACCOUNT ra ON r.Resident_ID = ra.Resident_ID
JOIN POINT_TRANSACTION pt ON ra.Account_ID = pt.Account_ID
WHERE MONTH(pt.Transaction_Date) = MONTH(CURRENT_DATE())
  AND YEAR(pt.Transaction_Date) = YEAR(CURRENT_DATE())
GROUP BY s.Society_ID, s.Name
ORDER BY Monthly_Points DESC;

SELECT * FROM Top_Residents_View LIMIT 10;

SELECT
    Segregation_Status,
    COUNT(*) AS Total_Count,
    (COUNT(*) * 100.0 / (SELECT COUNT(*) FROM VERIFICATION_RECORD)) AS Percentage
FROM VERIFICATION_RECORD
GROUP BY Segregation_Status;

SELECT * FROM PICKUP_REQUEST WHERE Status = 'Pending';

SELECT
    vr.Verification_ID,
    vr.Verification_Date,
    vr.Notes,
    r.First_Name,
    r.Last_Name
FROM VERIFICATION_RECORD vr
JOIN PICKUP_REQUEST pr ON vr.Request_ID = pr.Request_ID
JOIN RESIDENT r ON pr.Resident_ID = r.Resident_ID
WHERE vr.Segregation_Status = 'Improper';
