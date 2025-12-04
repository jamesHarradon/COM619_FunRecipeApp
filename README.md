## Overview
This is our repository for the COM619 DevOps Assignment, providing access to the codebase, pipelines and project board.

### Contributors:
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


<!-- TABLE OF CONTENTS -->
## Table of Contents
* [Getting Started](#getting-started)
* [Built With](#built-with)
* [Populating The Database](#populating-the-database)

## Getting Started

First, run the development server:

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

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Built With
This section lists any major frameworks/libraries used to during the development of this project.

* [![Next][Next.js]][Next-url]

## Populating the database:

In order to add some test data into the data, I have created a script that generates 3 recipes and 3 users, under /src/scripts/populate.ts. To run this just run `npm run populate`. This will also clear all data in the database at the beginning. Note prior to running the command, the development server needs to be running.

## Running Storybook:
Storybook is a testing framework that is used as a playground for testing and running UI components. Its development enviroment allows us to create and test components in isolation. It runs separate to the website, so project dependencies do not affect the behaviour of components.

To run storybook, you first need to run `npx playwright install`, once that has successfully installed, to enter the development environment run `npm run storybook`

<p align="center">
<img width="650" height="350" alt="image" src="https://github.com/user-attachments/assets/411963b7-3509-4329-88d7-83e148f51e99" />
</p>


## Running Cypress E2E:
Cypress is a front-end testing framework used to perform automated  end-to-end testing of web applications. All our cypress tests are located inside COM619_FunRecipeApp/cypress.
To run, Ensure the website is running using `npm run dev`. Once it is running, open a new terminal and run `npx cypress open`, this will open the Cypress console, then click E2E testing, select one of the two browser choices provided, then press the "Start E2E Testing" button. Inside the "Specs" tab select one of the files and let the tests run.

<p align="center">
  <img width="650" height="350" alt="image" src="https://github.com/user-attachments/assets/1931d1fb-8eb2-478c-a7f5-b74f90727e01" />
</p>



## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deployed Using Render

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.


<!-- MARKDOWN LINKS & IMAGES -->
<!-- https://www.markdownguide.org/basic-syntax/#reference-style-links -->
[Next.js]: https://img.shields.io/badge/next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white
[Next-url]: https://nextjs.org/
