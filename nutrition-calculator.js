"use strict";

// Sample recipes with quantities in grams
const baseRecipe = {
    "avocado-raw": 80,
    "milk-whole": 100,
    "nutritional-powder-mix-protein-nfs": 30
};

const recipes = {
    vanilla: {
        ...baseRecipe
    },
    raspberry: {
        ...baseRecipe,
        "raspberries-frozen": 30
    },
    chocolate: {
        ...baseRecipe,
        "cocoa-powder-not-reconstituted": 10
    },
    coconut: {
        ...baseRecipe,
        "coconut-fresh": 20
    }
};

// Fetch and calculate nutritional values
async function calculateNutrition(recipe) {
    const totals = {
        calories: 0,
        protein: 0,
        fat: 0,
        carbs: 0,
        fiber: 0
    };

    for (const [ingredient, grams] of Object.entries(recipe)) {
        const response = await fetch(
            `https://allthenutrients.com/api/v1/foods/${ingredient}.json`,
            { cache: "no-store" }
        );

        if (!response.ok) {
            throw new Error("Could not load ingredient data.");
        }

        const data = await response.json();

        const getNutrient = (...ids) => {
            const nutrient = data.nutrients.find(
                n => ids.includes(n.nutrientId)
            );

            if (!Number.isFinite(nutrient?.amount)) {
                throw new Error("Missing nutritional data.");
            }

            return nutrient.amount * grams / 100;
        };

        totals.calories += getNutrient(1008);
        totals.protein += getNutrient(1003);
        totals.fat += getNutrient(1004);
        totals.carbs += getNutrient(1005, 1050);
        totals.fiber += getNutrient(1079);
    }

    return totals;
}

// Custom Web Component
class NutritionCalculator extends HTMLElement {

    static get observedAttributes() {
        return ["serving"];
    }

    connectedCallback() {
        if (this.querySelector("h2")) return;

        const heading = document.createElement("h2");
        heading.textContent = "Pudology Nutrition Calculator";

        const label = document.createElement("label");
        label.textContent = "Choose a sample pudding: ";
        label.htmlFor = "pudding-select";

        const select = document.createElement("select");
        select.id = "pudding-select";

        for (const flavor of Object.keys(recipes)) {
            const option = document.createElement("option");
            option.value = flavor;
            option.textContent =
                flavor.charAt(0).toUpperCase() + flavor.slice(1);

            select.appendChild(option);
        }

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = "Calculate Nutrition";

        const status = document.createElement("p");
        status.setAttribute("role", "status");
        status.textContent = "Select a pudding to explore its nutrition.";

        this.results = document.createElement("div");
        this.results.className = "nutrition-results";

        this.totals = null;

        select.addEventListener("change", () => {
            this.totals = null;
            this.results.textContent = "";
            status.textContent = "Click Calculate Nutrition.";
            button.textContent = "Calculate Nutrition";
        });

        button.addEventListener("click", async () => {
            status.textContent = "Calculating nutrition...";
            this.results.textContent = "";
            this.totals = null;

            button.disabled = true;
            select.disabled = true;

            try {
                const recipe = recipes[select.value];

                this.totals = await calculateNutrition(recipe);

                this.totalWeight = Object.values(recipe).reduce(
                    (sum, grams) => sum + grams, 0
                );

                this.displayNutrition();

                status.textContent =
                    "Nutrition calculated successfully.";

                button.textContent = "Calculate Nutrition";

            } catch (error) {
                this.totals = null;
                this.results.textContent = "";

                status.textContent =
                    "Could not retrieve nutrition data. Please try again.";

                button.textContent = "Try Again";

            } finally {
                button.disabled = false;
                select.disabled = false;
            }
        });

        this.append(
            heading, label, select, button, status, this.results
        );
    }

    // Update results when the serving preference changes
    attributeChangedCallback() {
        this.displayNutrition();
    }

    // Display nutritional results
    displayNutrition() {
        if (!this.totals || !this.results) return;

        const per100g = this.getAttribute("serving") === "100g";

        const multiplier = per100g
            ? 100 / this.totalWeight
            : 1;

        this.results.textContent = "";

        const heading = document.createElement("h3");

        heading.textContent = per100g
            ? "Estimated Nutrition per 100 g"
            : `Estimated Nutrition per Sample Serving (${this.totalWeight} g)`;

        this.results.appendChild(heading);

        const nutrients = [
            ["Calories", this.totals.calories, "kcal"],
            ["Protein", this.totals.protein, "g"],
            ["Fat", this.totals.fat, "g"],
            ["Carbohydrates", this.totals.carbs, "g"],
            ["Fiber", this.totals.fiber, "g"]
        ];

        const list = document.createElement("ul");

        for (const [name, amount, unit] of nutrients) {
            const item = document.createElement("li");

            item.textContent =
                `${name}: ${(amount * multiplier).toFixed(1)} ${unit}`;

            list.appendChild(item);
        }

        this.results.appendChild(list);
    }
}

customElements.define("nutrition-calculator", NutritionCalculator);

// External control and saved preference
const calculator = document.querySelector("nutrition-calculator");
const servingSelect = document.querySelector("#serving-select");

if (calculator && servingSelect) {
    let savedServing = "serving";

    try {
        const storedServing = localStorage.getItem(
            "hw6-nutrition-serving"
        );

        if (storedServing === "serving" || storedServing === "100g") {
            savedServing = storedServing;
        }

    } catch (error) {
        // Keep the default if storage is unavailable.
    }

    servingSelect.value = savedServing;
    calculator.setAttribute("serving", savedServing);

    servingSelect.addEventListener("change", () => {
        calculator.setAttribute("serving", servingSelect.value);

        try {
            localStorage.setItem(
                "hw6-nutrition-serving",
                servingSelect.value
            );

        } catch (error) {
            // The control still works if saving fails.
        }
    });
}
