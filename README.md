
# CSE 134B - Homework 6

## Repository

https://github.com/SyrineMekni/cse134b-hw6

## Deployed Website

https://cse134b-hw6.pages.dev/

## Installation, Build, and Preview Instructions

Tested with Node.js v26.13.1. The generated output folder is `_site`.

1. Clone the repository.
2. Run `npm ci` to install dependencies.
3. Run `npm run build` to generate the website.
4. Run `npm run start` to start the local server.
5. Open http://localhost:8080/ in your browser.

## Rebuild Checks for Parts 1 and 2

**Part 1:** Editing `_includes/footer.njk` and running `npm run build` updates the shared footer across the website.

- Homepage: https://cse134b-hw6.pages.dev/
- About: https://cse134b-hw6.pages.dev/about.html
- Signature Puddings: https://cse134b-hw6.pages.dev/puddings.html

**Part 2:** I added Coconut & Lucuma to `_data/puddings.json` and rebuilt the website. Eleventy automatically updated the collection index and generated a new detail page using `pudding-detail.njk`.

- Collection index: https://cse134b-hw6.pages.dev/puddings.html
- New detail page: https://cse134b-hw6.pages.dev/puddings/coconut-lucuma/

## Project Overview

For this homework, I used Eleventy with Nunjucks to generate my Pudology website. The website includes a shared layout, a data-driven pudding collection, individual pudding pages, and a Nutrition Calculator Web Component.

---

# Portfolio Walkthrough

## 1. Visitor Task and Design Decisions

My website is for people who want to learn about Pudology and explore our superfood protein puddings before purchasing them.

One task a visitor might have is exploring the estimated nutrition of different sample pudding recipes.

Starting from the homepage, the visitor clicks **Signature Puddings** in the navigation. On that page, they can read about the different flavors and scroll to the **Pudology Nutrition Calculator**. They select a sample pudding and click **Calculate Nutrition** to see estimated calories, protein, fat, carbohydrates, and fiber. They can also choose between nutrition per sample serving and per 100 grams.

I placed the calculator on the Signature Puddings page because visitors are already exploring our products there. I think it makes more sense to provide this nutritional information while they are looking at the puddings rather than placing it on a separate page.

The main source files are:

- `_includes/layout.njk` — defines the shared page structure.
- `_includes/navigation.njk` — defines the navigation links.
- `_includes/footer.njk` — defines the shared footer.
- `puddings.njk` — defines the Signature Puddings page and includes the component.
- `_data/puddings.json` — stores the pudding collection information.
- `pudding-detail.njk` — generates the individual pudding pages.
- `nutrition-calculator.js` — defines the Web Component and its behavior.
- `style.css` — provides the styling and theme colors.

At build time, Eleventy generates the HTML pages, including the pudding collection and individual detail pages.

In the browser, JavaScript runs the Nutrition Calculator. When a visitor clicks the button, the component fetches nutritional information from an API, calculates the estimated totals, and updates the page without reloading it.

## 2. Testing and Failure Recovery

I tested the Nutrition Calculator in Chrome on the Signature Puddings page (`/puddings.html`).

**Successful request:** I selected a pudding and clicked **Calculate Nutrition**. The page displayed "Calculating nutrition..." and then "Nutrition calculated successfully." It showed five values: calories, protein, fat, carbohydrates, and fiber.

**Failed request:** I opened Chrome DevTools, went to the Network tab, and changed the connection to Offline. When I clicked Calculate Nutrition, the component displayed "Could not retrieve nutrition data. Please try again." The button changed to **Try Again**.

**Recovery:** I changed the connection back to No throttling and clicked Try Again without refreshing the page. The component fetched the information again and displayed the results successfully.

In `nutrition-calculator.js`, `response.ok` checks whether the HTTP request succeeded. The `try/catch` handles errors and displays feedback, while the `finally` block enables the controls again.

I also tested the calculator using only the keyboard, checked both light and dark themes, and confirmed that `localStorage` remembered the serving preference after I refreshed the page.

Finally, I disabled JavaScript in Chrome. The pudding descriptions and navigation still worked because Eleventy had already generated their HTML. The `<noscript>` element in `puddings.njk` displayed a message explaining that the calculator requires JavaScript.

## 3. Technical Explanation — Option C: Progressive Enhancement

Progressive enhancement means building a website that works with basic HTML first, then adding CSS and JavaScript to improve the user experience.

Graceful degradation means building a website with advanced features but making sure it remains usable when some of those features stop working.

I used progressive enhancement in my website. Visitors can still read the pudding descriptions and navigate between pages without JavaScript. The Nutrition Calculator is an additional feature that improves their experience when JavaScript is enabled.

I verified this by disabling JavaScript in Chrome and checking that the main content and navigation on `/puddings.html` still worked.

## 4. Changed Requirement — Option C: Visitors Have Trouble Finding the Right Entry

I would add a smart search bar to the Signature Puddings page, especially since we plan to add more flavors to our collection in the future.

I would like the search bar to work even when customers misspell a flavor or don't remember its exact name. For example, if someone types "avonilla," they could still find Vanilla Velvet, or if they type "choberry," they could get suggestions for chocolate and berry flavors. I would use fuzzy search and alternative keywords to make this possible.

For this feature, I would add the search bar in `puddings.njk`, add alternative keywords to `_data/puddings.json`, and create a JavaScript file to handle the search. I would also update `style.css` to keep the same design as the rest of my website.

This would make it easier for our customers to find their favorite puddings. However, it would require more JavaScript code to maintain, and sometimes the search might return unrelated results.

I would test it by typing different flavor names, misspelled words, incomplete names, and words that have no matching results. I would also disable JavaScript to make sure customers can still browse all our puddings.

## 5. AI-Assisted Maintainability Review

### AI Recommendation

The AI pointed out that using `{% include "footer.njk" %}` makes my code easier to maintain. I agree because if I want to change something in the footer, I only need to update `_includes/footer.njk` instead of editing every page separately.

The AI also suggested adding a comment to explain what `{{ content | safe }}` does in `_includes/layout.njk`.

### My Evaluation

I would adopt this suggestion because another developer might not be familiar with Nunjucks, and a simple comment could help them understand the code. It would not change how my website works. However, if I change the code later, I might also need to update the comment.

I would run `npm run build` before and after adding the comment and check the homepage, the Signature Puddings page, and an individual pudding page. I would make sure the content and footer still display correctly and that the comment does not appear in the generated HTML.

### AI Response Screenshot

![AI maintainability review - Part 1](ai-review-1.png)

![AI maintainability review - Part 2](ai-review-2.png)


---

## Extra Credit - Pudology Macro Scaler

Deployed app: https://cse134b-hw6.pages.dev/macro-scaler.html

I created a small single-page app that calculates the estimated macros for a selected number of Vanilla Velvet puddings.

The HTML is in `macro-scaler.njk`, and the JavaScript is in `macro-scaler.js`.

I use `form.addEventListener("submit", ...)` to handle the form submission and `fetch()` to send the following request:

- Endpoint: https://api.oq-134b.site/validate-inputs
- Method: POST
- Header: Content-Type: application/json
- Body: JSON.stringify({ inputs: { quantity: count } })

I check `response.ok`, read the JSON response, and use `data.inputs.quantity` in `showResult()` to calculate and display the results.

Without `preventDefault()`, the browser would submit the form normally and reload or navigate away from the page.

I use `history.pushState()`, `URLSearchParams`, and `popstate` to support shareable URLs, refresh, and browser Back and Forward.

I successfully tested the calculations, POST request, URL sharing, browser history, error handling, and retry functionality locally in Chrome.

The nutritional values are for demonstration purposes only.

