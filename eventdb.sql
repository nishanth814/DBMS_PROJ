-- ============================================
-- Comprehensive Public Event Management DB
-- Run this file first in MySQL
-- ============================================

CREATE DATABASE IF NOT EXISTS eventdb;
USE eventdb;

-- Lookup Tables
CREATE TABLE IF NOT EXISTS ROLE (
    Role_ID INT AUTO_INCREMENT PRIMARY KEY,
    Role_Name VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS EVENT_TYPE (
    Event_Type_ID INT AUTO_INCREMENT PRIMARY KEY,
    Event_Type_Name VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS EVENT_STATUS (
    Status_ID INT AUTO_INCREMENT PRIMARY KEY,
    Status_Name VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS TICKET_PRICING (
    Ticket_Type VARCHAR(50) PRIMARY KEY,
    Price DECIMAL(10, 2) NOT NULL
);

-- Core Tables
CREATE TABLE IF NOT EXISTS ORGANIZATION (
    Organization_ID INT AUTO_INCREMENT PRIMARY KEY,
    Organization_Name VARCHAR(150) NOT NULL,
    Contact_Email VARCHAR(100),
    Contact_Phone VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS PARTICIPANT (
    Participant_ID INT AUTO_INCREMENT PRIMARY KEY,
    Participant_Name VARCHAR(100) NOT NULL,
    Email VARCHAR(100) UNIQUE NOT NULL,
    Phone_Number VARCHAR(20),
    Age INT CHECK (Age > 0 AND Age < 120)
);

CREATE TABLE IF NOT EXISTS ORGANIZER (
    Organizer_ID INT AUTO_INCREMENT PRIMARY KEY,
    Organizer_Name VARCHAR(100) NOT NULL,
    Contact_Number VARCHAR(20),
    Email VARCHAR(100),
    Organization_ID INT,
    Role_ID INT,
    FOREIGN KEY (Organization_ID) REFERENCES ORGANIZATION(Organization_ID),
    FOREIGN KEY (Role_ID) REFERENCES ROLE(Role_ID)
);

CREATE TABLE IF NOT EXISTS VENUE (
    Venue_ID INT AUTO_INCREMENT PRIMARY KEY,
    Venue_Name VARCHAR(150) NOT NULL,
    Location VARCHAR(200),
    Capacity INT,
    Venue_Type VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS EVENT (
    Event_ID INT AUTO_INCREMENT PRIMARY KEY,
    Event_Name VARCHAR(150) NOT NULL,
    Event_Description TEXT,
    Event_Start_Date DATE NOT NULL,
    Event_End_Date DATE NOT NULL,
    Event_Type_ID INT,
    Venue_ID INT,
    Organizer_ID INT,
    Status_ID INT,
    FOREIGN KEY (Event_Type_ID) REFERENCES EVENT_TYPE(Event_Type_ID),
    FOREIGN KEY (Venue_ID) REFERENCES VENUE(Venue_ID),
    FOREIGN KEY (Organizer_ID) REFERENCES ORGANIZER(Organizer_ID),
    FOREIGN KEY (Status_ID) REFERENCES EVENT_STATUS(Status_ID)
);

CREATE TABLE IF NOT EXISTS EVENT_SESSION (
    Session_ID INT AUTO_INCREMENT PRIMARY KEY,
    Session_Title VARCHAR(150) NOT NULL,
    Session_Start_Time DATETIME,
    Session_End_Time DATETIME,
    Event_ID INT,
    FOREIGN KEY (Event_ID) REFERENCES EVENT(Event_ID)
);

CREATE TABLE IF NOT EXISTS REGISTRATION (
    Registration_ID INT AUTO_INCREMENT PRIMARY KEY,
    Registration_Date DATE NOT NULL,
    Participant_ID INT,
    Event_ID INT,
    FOREIGN KEY (Participant_ID) REFERENCES PARTICIPANT(Participant_ID),
    FOREIGN KEY (Event_ID) REFERENCES EVENT(Event_ID)
);

CREATE TABLE IF NOT EXISTS TICKET (
    Ticket_ID INT AUTO_INCREMENT PRIMARY KEY,
    Ticket_Type VARCHAR(50),
    Event_ID INT,
    Participant_ID INT,
    FOREIGN KEY (Ticket_Type) REFERENCES TICKET_PRICING(Ticket_Type),
    FOREIGN KEY (Event_ID) REFERENCES EVENT(Event_ID),
    FOREIGN KEY (Participant_ID) REFERENCES PARTICIPANT(Participant_ID)
);

CREATE TABLE IF NOT EXISTS PAYMENT (
    Payment_ID INT AUTO_INCREMENT PRIMARY KEY,
    Payment_Method VARCHAR(50),
    Payment_Status VARCHAR(50),
    Payment_Date DATE,
    Amount DECIMAL(10, 2),
    Ticket_ID INT,
    FOREIGN KEY (Ticket_ID) REFERENCES TICKET(Ticket_ID)
);

CREATE TABLE IF NOT EXISTS ATTENDANCE (
    Attendance_ID INT AUTO_INCREMENT PRIMARY KEY,
    Attendance_Status VARCHAR(20) DEFAULT 'Present',
    Participant_ID INT,
    Session_ID INT,
    FOREIGN KEY (Participant_ID) REFERENCES PARTICIPANT(Participant_ID),
    FOREIGN KEY (Session_ID) REFERENCES EVENT_SESSION(Session_ID)
);

CREATE TABLE IF NOT EXISTS FEEDBACK (
    Feedback_ID INT AUTO_INCREMENT PRIMARY KEY,
    Rating INT CHECK (Rating >= 1 AND Rating <= 5),
    Comments TEXT,
    Participant_ID INT,
    Event_ID INT,
    FOREIGN KEY (Participant_ID) REFERENCES PARTICIPANT(Participant_ID),
    FOREIGN KEY (Event_ID) REFERENCES EVENT(Event_ID)
);

-- ============================================
-- Sample Seed Data
-- ============================================

INSERT INTO ROLE (Role_Name) VALUES ('Event Coordinator'), ('Technical Lead'), ('Marketing Head');

INSERT INTO EVENT_TYPE (Event_Type_Name) VALUES ('Conference'), ('Workshop'), ('Concert'), ('Sports'), ('Exhibition');

INSERT INTO EVENT_STATUS (Status_Name) VALUES ('Upcoming'), ('Ongoing'), ('Completed'), ('Cancelled');

INSERT INTO TICKET_PRICING (Ticket_Type, Price) VALUES ('VIP', 2000.00), ('Standard', 500.00), ('Free', 0.00);

INSERT INTO ORGANIZATION (Organization_Name, Contact_Email, Contact_Phone)
VALUES ('TechFest Corp', 'info@techfest.com', '9876543210'),
       ('Cultural Society', 'contact@culturalsoc.org', '9123456780');

INSERT INTO VENUE (Venue_Name, Location, Capacity, Venue_Type)
VALUES ('Main Auditorium', 'Chennai, Tamil Nadu', 1000, 'Indoor'),
       ('Open Ground', 'Chennai, Tamil Nadu', 5000, 'Outdoor'),
       ('Seminar Hall A', 'Chennai, Tamil Nadu', 200, 'Indoor');

INSERT INTO ORGANIZER (Organizer_Name, Contact_Number, Email, Organization_ID, Role_ID)
VALUES ('Arjun Sharma', '9000000001', 'arjun@techfest.com', 1, 1),
       ('Priya Nair', '9000000002', 'priya@culturalsoc.org', 2, 3);

INSERT INTO PARTICIPANT (Participant_Name, Email, Phone_Number, Age)
VALUES ('Rahul Kumar', 'rahul@example.com', '9111111111', 21),
       ('Sneha Rao', 'sneha@example.com', '9222222222', 22),
       ('Vikram Patel', 'vikram@example.com', '9333333333', 20);

INSERT INTO EVENT (Event_Name, Event_Description, Event_Start_Date, Event_End_Date, Event_Type_ID, Venue_ID, Organizer_ID, Status_ID)
VALUES ('Tech Summit 2025', 'Annual technology conference with workshops and keynotes', '2025-08-10', '2025-08-12', 1, 1, 1, 1),
       ('Cultural Fest', 'College cultural extravaganza with music and dance', '2025-09-05', '2025-09-07', 3, 2, 2, 1);

INSERT INTO EVENT_SESSION (Session_Title, Session_Start_Time, Session_End_Time, Event_ID)
VALUES ('Keynote: Future of AI', '2025-08-10 09:00:00', '2025-08-10 10:30:00', 1),
       ('Workshop: Cloud Computing', '2025-08-10 11:00:00', '2025-08-10 13:00:00', 1);

INSERT INTO REGISTRATION (Registration_Date, Participant_ID, Event_ID)
VALUES ('2025-07-01', 1, 1), ('2025-07-02', 2, 1), ('2025-07-03', 3, 2);

INSERT INTO ATTENDANCE (Attendance_Status, Participant_ID, Session_ID)
VALUES ('Present', 1, 1), ('Present', 2, 1), ('Absent', 3, 2);
