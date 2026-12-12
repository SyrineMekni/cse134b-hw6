
const form = document.querySelector("#macro-form");
const quantity = document.querySelector("#quantity");
const message = document.querySelector("#message");
const calculate = document.querySelector("#calculate");

const formView = document.querySelector("#form-view");
const resultView = document.querySelector("#result-view");

function showResult(count) {
    document.querySelector("#count").textContent = count;
    document.querySelector("#protein").textContent = count * 30;
    document.querySelector("#fat").textContent = count * 7;
    document.querySelector("#carbs").textContent = count * 12;
    document.querySelector("#fiber").textContent = count * 5;

    formView.hidden = true;
    resultView.hidden = false;
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const count = Number(quantity.value);

    if (!Number.isSafeInteger(count) || count < 1) {
        message.textContent = "Enter a positive whole number.";
        return;
    }

    message.textContent = "Calculating macros...";
    calculate.disabled = true;

    try {
        const response = await fetch(
            "https://api.oq-134b.site/validate-inputs",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    inputs: {
                        quantity: count
                    }
                })
            }
        );

        if (!response.ok) {
            throw new Error("Request failed");
        }

        const data = await response.json();
        const validatedCount = data.inputs.quantity;

        if (!Number.isSafeInteger(validatedCount) || validatedCount < 1) {
            throw new Error("Invalid quantity");
        }

        history.pushState(null, "", "?quantity=" + validatedCount);

        message.textContent = "";
        calculate.textContent = "Calculate Macros";

        showResult(validatedCount);

    } catch (error) {
        message.textContent = "Something went wrong. Please try again.";
        calculate.textContent = "Try Again";

    } finally {
        calculate.disabled = false;
    }
});

function restoreView() {
    const params = new URLSearchParams(window.location.search);
    const count = Number(params.get("quantity"));

    message.textContent = "";

    if (Number.isSafeInteger(count) && count > 0) {
        quantity.value = count;
        showResult(count);
    } else {
        formView.hidden = false;
        resultView.hidden = true;
    }
}

document.querySelector("#back").addEventListener("click", () => {
    history.pushState(null, "", window.location.pathname);
    restoreView();
});

window.addEventListener("popstate", restoreView);

restoreView();

