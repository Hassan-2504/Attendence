# Attendance Frontend — UI Report

This report focuses solely on the user interface and user experience. It avoids technical details and describes how users interact with the screens, navigation, and responsive design.

---

## 1. Overview

- The interface supports two primary audiences: everyday users (students/teachers) and administrators.
- The experience is clean and structured with a top header, left sidebar, and a central content area.
- The UI is responsive: it adapts gracefully from mobile to tablet to desktop, keeping actions accessible and content readable.

---

## 2. Navigation & Layout

- Header: Displays the app title/branding and user-related actions.
- Sidebar: Provides clear section links such as Dashboard, Attendance (Mark, My, Report), and Admin (Users, Classes, Enrollments).
- Content Area: Shows page-specific content like cards, tables, forms, and filters.

### Responsive Behavior

- Mobile: Sidebar collapses into a menu; content stacks vertically; actions are presented as prominent buttons.
- Tablet: Sidebar can remain visible; cards and content use 1–2 columns; tables scroll horizontally if needed.
- Desktop: Sidebar is fixed; cards display in multiple columns; tables show full width with comfortable spacing.

---

## 3. Screen Summaries

### Login

- Simple form with email and password fields.
- Clear call-to-action to sign in, with subtle prompts for help.

### Dashboard

- Summary cards highlight key stats (e.g., classes, attendance rates).
- Quick links guide users to common actions.

### Attendance

- Mark Attendance: Select a class/date, view enrolled users, and record presence quickly.
- My Attendance: Personal history with dates, statuses, and totals.
- Attendance Report: Filters for class/date/status with an organized table of results.

### Admin

- Manage Users: List and search users, add new users, update roles.
- Manage Classes: Create classes, view class lists, and edit details.
- Enrollments: Assign users to classes, view enrollment lists, and adjust as needed.

---

## 4. User Stories

### Student

- As a student, I want to view my attendance so that I can monitor my participation.
- As a student, I want to see clear status labels so that I can quickly understand my record.

### Teacher

- As a teacher, I want to mark attendance quickly for a selected class so that the process is efficient.
- As a teacher, I want to review past attendance so that I can follow up with students.

### Administrator

- As an admin, I want to manage users so that the right people have access.
- As an admin, I want to create and edit classes so that the schedule reflects reality.
- As an admin, I want to manage enrollments so that students are assigned correctly.
- As an admin, I want to view attendance reports so that I can understand trends.

---

## 5. Wireframes (Textual)

The wireframes below outline the visual hierarchy and primary actions.

### Login

Mobile & Desktop (stacked):

- Page Title
- Email Field
- Password Field
- Sign In Button
- Helper link (e.g., "Need help?")

### Dashboard

Desktop:

- Header (top)
- Sidebar (left)
- Content (center):
  - Row of Stat Cards (e.g., Total Classes, Today’s Attendance)
  - Quick Actions section (links/buttons)

Mobile:

- Header (top) with menu toggle
- Content stacks:
  - Stat Cards (single column)
  - Quick Actions

### Mark Attendance

Desktop:

- Filters (top): Class Selector, Date Picker
- Attendance List (center): Names with status controls
- Primary Action: Save/Submit

Mobile:

- Filters collapse into stacked controls
- List items show name + status button
- Save/Submit is fixed or prominent at bottom

### My Attendance

- Filters (optional): Date range and status
- List/Table: Date, Class, Status
- Totals/Summary at top or bottom

### Attendance Report

- Filters: Class, Date range, Status
- Results Table: Date, Class, User, Status
- Optional: Export/Print action

### Admin — Manage Users

- Search/Filter bar
- Users Table: Name, Email, Role, Actions
- Add User Button (prominent)

### Admin — Manage Classes

- Class Form: Name, Schedule
- Classes Table/List: Name, Details, Actions
- Add Class Button

### Admin — Enrollments

- Class Selector
- Enrollment List/Table: User, Assigned Class, Actions
- Add/Remove Assignment Buttons

---

## 6. Storyboards (User Flows)

### Authentication Flow

1. User opens the app and sees the Login screen.
2. User enters credentials and taps Sign In.
3. User lands on the Dashboard with clear navigation.

### Student: Review Attendance

1. User opens the Attendance section and selects My Attendance.
2. User views a list of records with dates and clear statuses.
3. User adjusts filters to see a specific range; totals update.

### Teacher: Mark Attendance

1. User opens Mark Attendance.
2. User selects a class and date; enrolled students appear.
3. User sets statuses and submits; confirmation appears.

### Admin: Manage Users & Classes

1. User opens Admin → Manage Users.
2. User searches or adds a user; the list updates.
3. User switches to Manage Classes; creates or edits a class.
4. User opens Enrollments to assign students to classes.

---

## 7. Visual Style & Feedback

- Clear labels and readable typography.
- Consistent use of badges and buttons for status and actions.
- Cards display summaries; tables show structured detail.
- Loading indicators appear when content is being fetched.
- Empty states guide users when lists have no items.

---

## 8. Accessibility & Clarity

- High-contrast elements for readability.
- Obvious focus states and clear interactive targets.
- Descriptive text for actions and sections.

---

## 9. Responsive Summary

- Mobile-first layouts keep actions reachable and content legible.
- Tablet layouts balance sidebar visibility and content space.
- Desktop layouts maximize information density while maintaining clarity.

---

## 10. Recommendations (Non-Technical)

- Keep key actions visible without scrolling on mobile.
- Use concise labels for filters and buttons.
- Provide helpful summaries (e.g., totals, quick stats) on related pages.
