# Interaction log – data dictionary

The log is `backend/logs/interaction_log.csv`, one row per event. It contains personal data (employee ID, age). Store and share it only as your data-protection rules allow.

**Blank values are written as the text NULL** (no empty cells) — treat it as a missing value, not the number zero, before doing arithmetic on numeric columns such as elapsed_s. Emoji and pictograph symbols (including arrows such as →) are removed from the text before it is saved.

| Column | Meaning |
|---|---|
| employee_id | Employee ID entered at the start of the session. Unique per person: the app refuses an ID that is already in the log. Saved in capitals. |
| age | Age in years, entered at the start (used to build the age-group breakdown in the Admin dashboard) |
| interface | A or B |
| task | T1 to T4: the position of the task in the session (not its difficulty) |
| task_name | Short name of the task, see the task table below |
| start_page | Page the interface starts on for the task (a setting in the app; Dashboard for both) |
| action | Event type, see below |
| date | Local date yyyy-mm-dd of the test computer |
| timestamp | Local time HH:MM:SS.mmm |
| elapsed_s | Seconds since Start was pressed for the task (NULL for Interface_Start, Interface_End, Questionnaire_Done, Session_End) |
| target | Text of the element clicked, or the field name for Input and Change (NULL if none) |
| detail | HTML tag for clicks, JSON from the app for App_ events, JSON with the check for Task_Check (NULL if none) |
| result | Clicked, Typed, Changed, Started, Completed, Gave_up, Begin, Complete, Submitted, or Correct / Partial / Incorrect on Task_Check rows (NULL for App_ events) |
| source | Outer = the testing app (Start, Done and so on), Inner = activity inside the app under test |

## Tasks: 4 of 8 per session, the same in A and B
Each session gets 4 of the 8 tasks in a random order (least-used tasks first, so usage stays balanced). **Both interfaces use the same 4 tasks in the same order.** The second interface benefits from practice; the first interface alternates by employee ID (odd = A first), so analyse the order as a factor. The first interface a person used is the one with the earliest date and timestamp for that employee_id.

| task_name | Level | Task Instruction (Non-revealing) | Checked as correct when |
|---|---|---|---|
| Open reading material | Simple | Find and open the Human–Computer Interaction reading material | App_resource_opened for HCI502, moduleIndex 1, resourceIndex 2 |
| Open announcement | Simple | Find and view the latest Computer Networks announcement | App_navigation page=news, then App_course_opened NET504 |
| Find due date | Medium | Find the due date for Computer Networks coursework | App_navigation page=assignments, then App_assignment_opened NET504 |
| Find grade | Medium | Check your grade for Database Systems | App_navigation page=grades, then App_course_opened DB503 |
| Find session room | Medium | Find the session room for Human–Computer Interaction | App_navigation page=calendar, then App_course_opened HCI502 |
| Open course via staff | Medium | Find who teaches Information Security and open the course | App_navigation page=staff, then App_course_opened SEC505 |
| Do practice quiz | Complex | Complete the Software Engineering practice quiz | App_resource_opened SWE507 (module 3, quiz), then App_quiz_option_selected, then App_quiz_submitted |
| Submit coursework | Complex | Download the template and submit your Database Systems coursework | App_course_file_downloaded (Report-Template.docx), then App_submission_file_selected, then App_assignment_submitted for DB503 |

## Actions
- **Interface_Start / Interface_End**: start and end of one interface.
- **Task_Start / Task_Done / Task_GiveUp**: task boundaries. There is no Done button: the app marks the task as done by itself (Task_Done, result Completed) at the moment the last required step happens, so task time = elapsed_s of Task_Done. If the person cannot do the task they press Can't complete (Task_GiveUp, result Gave_up). Exactly one of the two happens per task.
- **Task_Check**: logged right after Task_Done (result Correct) and right after Task_GiveUp (result Partial if some steps were met, Incorrect if none). detail = `{"met":[...],"missing":[...]}` lists the steps. The person sees "Task completed" and can press Next task only after Task_Done or Task_GiveUp.
- **Click, Input, Change**: raw interactions in the inner app. Input gives one row per typing burst and never the typed text.
- **App_navigation** `{page, courseId?, moduleIndex?, resourceIndex?}`: a page change. Pages: dashboard, courses, course, resource, assignments, assignment, grades, news, calendar, staff.
- **App_course_opened** `{courseId}`, **App_module_toggled** `{courseId, index}`, **App_resource_opened** `{courseId, moduleIndex, resourceIndex}`, **App_assignment_opened** `{courseId}`, **App_course_file_downloaded** `{courseId, fileName}`, **App_submission_file_selected** `{courseId, fileName}`, **App_assignment_submitted** `{courseId, fileName, fileSize}`, **App_quiz_option_selected** `{resource, answerIndex}`, **App_quiz_submitted** `{courseId, resource, correct}`: events the inner app reports. They are not one-to-one with clicks.
- **Questionnaire_Done**: the NASA-TLX form was submitted (target NASA_TLX).
- **Session_End**: the whole session is finished.

## Measures you can build
- Success rate per interface and task_name = Task_Done rows divided by Task_Done plus Task_GiveUp rows. For failed tasks, the Task_Check detail shows how far the person got.
- Task time, number of Click rows between Task_Start and Task_Done, and detours (App_navigation pages that are not needed for the task).

## NASA-TLX file: `backend/logs/nasa_tlx.csv`
One row per employee and interface. Join to the interaction log on employee_id and interface.

| Column | Meaning |
|---|---|
| employee_id, age, interface | As in the interaction log |
| date, timestamp | When the form was submitted |
| mental_demand, physical_demand, temporal_demand, effort, frustration | 0 to 100 in steps of 5; higher means more |
| performance | 0 to 100; 0 = perfect, 100 = failure (lower means more success) |
| raw_tlx | Plain average of the six scales (Raw TLX, no pairwise weighting), one decimal |

## System Usability Scale (SUS) file: `backend/logs/sus.csv`
One row per employee and interface. Join to the interaction log on employee_id and interface.

| Column | Meaning |
|---|---|
| employee_id, age, interface | As in the interaction log |
| date, timestamp | When the form was submitted |
| q1 to q10 | 1 to 5 Likert scale responses for the 10 standard SUS items (1 = Strongly disagree, 5 = Strongly agree) |
| sus_score | Standard composite SUS score from 0.0 to 100.0, one decimal (sum of normalized items * 2.5) |

## Reach-Out Feedback file: `backend/logs/feedback.csv`
Submissions from the Requests & Reach-out form.

| Column | Meaning |
|---|---|
| date, timestamp | When the feedback was submitted |
| employee_id | ID of the submitting employee |
| category | Feedback category (Usability, Bug, Task Clarity, Suggestion, Other) |
| interface | Interface evaluated (A, B, or Both) |
| message | Free-text feedback message |
| wants_followup | YES or NO indicating permission for follow-up interview |

## Sample 20 Tester Accounts (Login Authentication)
Employees log in via the outer UI modal with their ID and individual password (`Pass@<ID_NUMBER>`) or the universal master password `PrefUX2026`.

| ID | Name | Age | Department | Password |
|---|---|---|---|---|
| E1001 | Alex Novak | 32 | Software Engineering | `Pass@1001` or `PrefUX2026` |
| E1002 | Elena Horvath | 25 | Product Design | `Pass@1002` or `PrefUX2026` |
| E1003 | Martin Kovac | 56 | Operations & QA | `Pass@1003` or `PrefUX2026` |
| E1004 | Zuzana Toth | 40 | Data Analytics | `Pass@1004` or `PrefUX2026` |
| E1005 | Tomas Balog | 35 | Cloud Infrastructure | `Pass@1005` or `PrefUX2026` |
| E1006 | Lucia Molnar | 43 | Human Resources | `Pass@1006` or `PrefUX2026` |
| E1007 | Peter Varga | 51 | Finance & Systems | `Pass@1007` or `PrefUX2026` |
| E1008 | Simona Nagy | 43 | Technical Writing | `Pass@1008` or `PrefUX2026` |
| E1009 | Michal Szabo | 24 | Frontend Dev | `Pass@1009` or `PrefUX2026` |
| E1010 | Maria Nemeth | 64 | Academic Affairs | `Pass@1010` or `PrefUX2026` |
| E1011 | Jan Polak | 23 | Mobile Engineering | `Pass@1011` or `PrefUX2026` |
| E1012 | Katarina Urban | 24 | UI/UX Research | `Pass@1012` or `PrefUX2026` |
| E1013 | Marek Kollar | 25 | Backend Services | `Pass@1013` or `PrefUX2026` |
| E1014 | Veronika Bednar | 32 | Project Management | `Pass@1014` or `PrefUX2026` |
| E1015 | Andrej Simko | 42 | Database Admin | `Pass@1015` or `PrefUX2026` |
| E1016 | Dominika Rusnak | 24 | Quality Assurance | `Pass@1016` or `PrefUX2026` |
| E1017 | Patrik Dudas | 24 | Cybersecurity | `Pass@1017` or `PrefUX2026` |
| E1018 | Lenka Beno | 34 | Customer Success | `Pass@1018` or `PrefUX2026` |
| E1019 | Rastislav Oravec | 52 | Infrastructure | `Pass@1019` or `PrefUX2026` |
| E1020 | Kristina Fekete | 21 | Junior Developer | `Pass@1020` or `PrefUX2026` |
