# Rita Alshoufi: portfolio

An interactive portfolio built with Java 17, Spring Boot, and Thymeleaf.

![Build](https://github.com/RitaAL/portfolio/actions/workflows/build.yml/badge.svg)

## What is in it

- **Rule playground:** change the facts and rules, and a small Java rule engine says which rules fire and why. The same rules are shown in Drools syntax.
- **API explorer:** call the site's own API from the page.
- **Skill search:** pick a skill to see where it was used.
- **Request journey:** follow one request through the layers of this application.
- **CV page:** `/cv`, ready to print.
- Quick menu with Ctrl+K, light and dark themes.

## Run

Open the folder in IntelliJ IDEA and run `PortfolioApplication`, or:

    mvn spring-boot:run

Then open http://localhost:8080

## Edit

All the text is in `src/main/resources/portfolio.yml`. Change it and restart.

## API

| Method | Path | What it does |
|---|---|---|
| GET | `/api/profile` | All the content of the site |
| GET | `/api/projects` | The projects |
| GET | `/api/skills?q=java` | Skills that match, and where they were used |
| POST | `/api/rules/run` | Runs rules against facts |

## Test

    mvn test

## Docker

    docker build -t rita-portfolio .
    docker run -p 8080:8080 rita-portfolio
