# Rita Alshoufi: portfolio

Personal portfolio built with Java 17, Spring Boot, and Thymeleaf.

![Build](https://github.com/RitaAL/portfolio/actions/workflows/build.yml/badge.svg)

## Run

Open the folder in IntelliJ IDEA and run `PortfolioApplication`, or:

    mvn spring-boot:run

Then open http://localhost:8080

## Edit

All the text is in `src/main/resources/portfolio.yml`. Change it and restart.

## Endpoints

| Method | Path | What it does |
|---|---|---|
| GET | `/` | The portfolio page |
| GET | `/api/profile` | The same content as JSON |
| POST | `/api/claims/check` | Runs a sample claim through the sample rules |

## Test

    mvn test

## Docker

    docker build -t rita-portfolio .
    docker run -p 8080:8080 rita-portfolio
