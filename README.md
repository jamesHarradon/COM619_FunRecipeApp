[![Contributors][contributors-shield]][contributors-url]
[![Issues][issues-shield]][issues-url]
[![Unlicense License][license-shield]][license-url]

# Fun Recipes

<p align="center">
<img width="1000" height="500" alt="image" src="https://github.com/user-attachments/assets/056285e2-ac40-43a9-8af1-a9450206db30" />
</p>

<p align="center">
<img width="1000" height="500" alt="image" src="https://github.com/user-attachments/assets/c1007cfa-5a44-4a54-9fcf-7a5f22870862" />
</p>

<!-- TABLE OF CONTENTS -->

## Table of Contents

- [Overview](README.md#overview)
  - [Contributors](README.md#contributors)
  - [Built Using](README.md#built-using)
- [Getting Started](README.md#getting-started)
- [Populating The Database](README.md#populating-the-database)
- [Deployed with Render](README.md#deployed-with-render)
- [Populating the database](README.md#populating-the-database)
- [Testing](README.md#testing)
  - [Running Jest Unit Tests](README.md#running-jest-unit-tests)
  - [Running Cypress E2E](README.md#running-cypress-e2e)
  - [Running Storybook](README.md#running-storybook)
- [Licence](README.md#licence)

## Overview

FunRecipes is a dynamic, crowd-sourced platform designed to provide culinary authors to share their recipes and connect cooks with a vast, curated library of accessible recipes.
We provide authors with powerful tools to transform their ideas into polished, shareable recipes:

- Comprehensive Recipe Editor: Our intuitive, feature-rich editor streamlines the creation process. Authors can quickly add and format recipes, including rich text descriptions, cost estimations, and preparation times.
- Ingredient Management: Easily input and adjust ingredients with intelligent parsing features, allowing for easy management and quick unit conversions, ensuring accuracy and mitigrating measuring units confusion between users.
- Media Integration: Upload high-quality photos to showcase the final dish, to show other cooks what's cooking.

FunRecipes makes cooking easier, more accessible, and more interactive for everyone:

- Vast, Searchable Library: Users can easily discover new meals using powerful filtering tools (by cuisine, cost, preparation time, etc.) to find the perfect recipe for any occasion.
- "Cook Now" Mode: Access recipes in a dedicated, distraction-free cooking interface that features large text and image making following steps seamless in the kitchen.
- Personal Recipe Collections: Save favorite recipes for future access.
- Public Review and Feedback Loop: Foster a vibrant community through public reviews and comments. Users can like their favourite recipes, provide constructive feedback, or share successes and modifications, creating a rewarding cycle of recognition and improvement for the author and letting other users know what's popular.
- Ingredient Conversions: No matter whether the user uses metric or imperial, Fun Recipes intelligently converts between the two

### Contributors:

This is our repository for the COM619 DevOps Assignment, providing access to the codebase, pipelines and project board.

<a href="https://github.com/jamesHarradon">
  <img src="https://github.com/jamesHarradon.png?size=100" 
       width="50" 
       height="50" 
  />
</a>
&nbsp;&nbsp;&nbsp;&nbsp;
<a href="https://github.com/WillBladon-Whittam">
  <img src="https://github.com/WillBladon-Whittam.png?size=100" 
       width="50" 
       height="50" 
  />
</a>
&nbsp;&nbsp;&nbsp;&nbsp;
<a href="https://github.com/PHP4Life">
  <img src="https://github.com/PHP4Life.png?size=100" 
       width="50" 
       height="50" 
  />
</a>
&nbsp;&nbsp;&nbsp;&nbsp;
<a href="https://github.com/CharlieClark9">
  <img src="https://github.com/CharlieClark9.png?size=100" 
       width="50" 
       height="50" 
  />
</a>

### Built using

The following languages, frameworks and tools have helped us develop this website

- [![Typescript][Typescript.org]][Typescript-url]
- [![Next][Next.js]][Next-url]
- [![React][React.js]][React-url]
- [![Mongo][MongoDB]][Mongo-url]
- [![Cypress][Cypress.io]][Cypress-url]
- [![Storybook][Storybook.js]][Storybook-url]
- [![Jest][Jest.js]][Jest-url]
- [![NextAuth][Nextauth.js]][Nextauth-url]

## Getting Started

EIther download the zip file or clone it from Github and run the following inside the directory:

To retrieve all the required packages

```bash
npm install
```

To run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Deployed with Render

Render allows us to quickly deploy our site without the issues of server management or setting up a DNS. Once all code is passed by our automated pipeline jobs and merged into the main branch, the production site gets updated. We have created two separate databases one for production and development

## Populating the database

In order to add some test data into the data, WE have created a script that generates 3 recipes and 3 users, under /src/scripts/populate.ts. To run this, just run `npm run populate`. This will also clear all data in the database at the beginning. Note prior to running the command, the development server needs to be running.

## Testing

### Running Jest Unit Tests

Jest is an open-source JavaScript testing framework designed, requiring minimal configuration, and comes with a built-in test runner. To begin running the tests,
`npm run test`

### Running Storybook

Storybook is a testing framework that is used as a playground for testing and running UI components. Its development enviroment allows us to create and test components in isolation. It runs separate to the website, so project dependencies do not affect the behaviour of components.

To run storybook, you first need to run `npx playwright install`, once that has successfully installed, to enter the development environment run `npm run storybook`

<p align="center">
<img width="650" height="350" alt="image" src="https://github.com/user-attachments/assets/411963b7-3509-4329-88d7-83e148f51e99" />
</p>

### Running Cypress E2E

Cypress is a front-end testing framework used to perform automated end-to-end testing of web applications. All our cypress tests are located inside COM619_FunRecipeApp/cypress.
To run, Ensure the website is running using `npm run dev`. Once it is running, open a new terminal and run `npx cypress open`, this will open the Cypress console, then click E2E testing, select one of the two browser choices provided, then press the "Start E2E Testing" button. Inside the "Specs" tab select one of the files and let the tests run.

<p align="center">
  <img width="650" height="350" alt="image" src="https://github.com/user-attachments/assets/1931d1fb-8eb2-478c-a7f5-b74f90727e01" />
</p>

## Licence

This project is released under the terms of the **GNU General Public License v3.0** (GPLv3).

The GPLv3 is a copyleft license, meaning that any software derived from this work must also be released under the GPLv3. It guarantees end users the four essential freedoms:

1.  The freedom to **run** the program as you wish, for any purpose.
2.  The freedom to **study** how the program works, and change it so it does your computing as you wish (access to the source code is a precondition for this).
3.  The freedom to **redistribute** copies so you can help your neighbors.
4.  The freedom to **distribute** copies of your modified versions to others.

---

**Full Text:**

You can find the full text of the license in this repository by visiting the official link below:

**[Read the GNU GPL v3.0 License Here](https://www.gnu.org/licenses/gpl-3.0.html)**

<!-- MARKDOWN LINKS & IMAGES -->

[Typescript.org]: https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white
[Typescript-url]: https://www.typescriptlang.org/
[Next.js]: https://img.shields.io/badge/next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white
[Next-url]: https://nextjs.org/
[React.js]: https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB
[React-url]: https://reactjs.org/
[Cypress.io]: https://img.shields.io/badge/cypress-%23E5E5E5?style=for-the-badge&logo=cypress&logoColor=058a5e
[Cypress-url]: https://www.cypress.io/#create
[MongoDB]: https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white
[Mongo-url]: https://www.mongodb.com
[Storybook.js]: https://img.shields.io/badge/Storybook-FF4785?style=for-the-badge&logo=storybook&logoColor=white
[Storybook-url]: https://storybook.js.org/
[Jest.js]: https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white
[Jest-url]: https://jestjs.io/
[Nextauth.js]: https://img.shields.io/badge/NextAuth.js-000000?style=for-the-badge&logo=nextauth&logoColor=white
[Nextauth-url]: https://next-auth.js.org/
[contributors-shield]: https://img.shields.io/github/contributors/jamesHarradon/COM619_FunRecipeApp.svg?style=for-the-badge
[contributors-url]: https://github.com/jamesHarradon/COM619_FunRecipeApp/graphs/contributors
[issues-shield]: https://img.shields.io/github/issues/jamesHarradon/COM619_FunRecipeApp.svg?style=for-the-badge
[issues-url]: https://github.com/jamesHarradon/COM619_FunRecipeApp/issues
[license-shield]: https://img.shields.io/badge/License-GPLv3-blue.svg?style=for-the-badge
[license-url]: https://www.gnu.org/licenses/gpl-3.0.en.html
