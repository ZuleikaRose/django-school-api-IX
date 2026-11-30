# School API IX

By the end of this assignment you will have a fully serviceable CRUD API with user authentication capabilities that will allow School staff to easily manage students and scholastic equipment.

## School API Update Capability

In this assignment you will implement the users capability to update Student, Subject, and Grade Data within our Django API through our React application.

## Tasks

Create CRUD capabilities for all 3 models within our School API.

- Grade:
  - Create a Grade with a Student, Subject, and a starting grade of 100.00
  - Update a Grades numeric value
  - Delete a Grade for a Student and Subject

- Student:
  - Create a Student with default values and no subject
  - Create a route that will allow you to add subjects to students
  - Update a Students (all fields)
  - Delete a Student from the DB

- Subject:
  - Create a Subject with default values
  - Update the name or professor of a Subject
  - Delete a Subject

## API Routes

All routes live under `http://localhost:8000/api/v1/` and take JSON bodies.

| Method | Route | What it does |
| ------ | ----- | ------------ |
| GET / POST | `students/` | List students / create one (`name`, `student_email`, `personal_email`; other fields get their defaults, no subjects) |
| GET / PUT / DELETE | `students/<id>/` | Read / update any or all fields / delete a student (and their grades) |
| POST / DELETE | `students/<id>/subjects/` | Add / drop a subject, body `{"subject_name": "Python"}` |
| GET / POST | `subjects/` | List subjects / create one (`subject_name`, `professor`) |
| GET / PUT / DELETE | `subjects/<name>/` | Read / update `subject_name` or `professor` / delete a subject (and its grades) |
| GET / POST | `grades/` | List grades (filter with `?student=<id>` or `?subject=<id>`) / create one from `student` plus `a_subject` (id) or `subject_name`; always starts at 100.00 |
| GET / PUT / DELETE | `grades/<id>/` | Read / update the numeric `grade` / delete a grade |

The React app (`school_proj/front-end`) uses all of these from the Students and Subjects pages. Its tests run with `npm test` (Jest).

## Running with Docker Compose

This project runs as two containers, **Django** (`server/`) and **PostgreSQL** (`db/`), started together with Docker Compose. Run every command below from the root of this repository (where `docker-compose.yml` lives).

```bash
# build the images and start both containers in the background
docker compose up -d --build

# open a shell inside the Django container
docker compose exec backend bash
```

Django commands must run **inside** the `backend` container, because `settings.py` reaches the database through the host name `db`:

```bash
# DOCKER CONTAINER TERMINAL
python manage.py migrate
python manage.py test
```

The API is served at [http://localhost:8000](http://localhost:8000). Useful commands:

| Command | What it does |
| ------- | ------------ |
| `docker compose ps` | Lists the containers and their status |
| `docker compose logs -f backend` | Follows Django's output |
| `docker compose down` | Stops and removes the containers (the database volume is kept) |
| `docker compose down -v` | Same, but also **deletes** the database volume |

> Whenever you `pip install` a new package, run `pip freeze > requirements.txt` inside `server/` (with your virtual environment active) and then `docker compose up -d --build` so the image gets the new package.
