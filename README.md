# Kassensturz Klar

Build a minimalist, dark-mode personal finance mobile web app (German UI) inspired by simple spreadsheets and Samsung Notes. Store all data locally in the browser (localStorage) with an option to export/import a JSON backup. Design it for fast, one-handed mobile typing with inline editing, zero clutter, and no bank integrations. Use 4 bottom navigation tabs:



1. **Überblick (Monthly Bills):**

   - A clean, editable list/table WITHOUT any booking-date or day column.

   - Columns/fields per item: Amount (€), Frequency or End Date (e.g., "Monatlich", "Nov 27"), Item Name, Type ("Nötige" highlighted yellow, "Unnötige" highlighted red), and a Done/Paid checkbox that strikes through the row.

   - Auto-calculated summary cards at the bottom: Total Summe, Nötige total, Unnötige total, and remaining unpaid amount.



2. **Bilanz (Balance Sheet):**

   - Two sections with auto-totals:

     - "Vermögenswerte" (Assets, green badge).

     - "Verbindlichkeit" (Liabilities, red badge) supporting grouped sub-items (e.g., a parent group like "Paypal Schulden" that automatically sums its sub-items).

   - Top banner showing "Eigenkapital" = Vermögenswerte - Verbindlichkeit, plus a last-updated date.



3. **Finanzplan (Budget & Savings Plan):**

   - Editable lists for "Einnahmen" (Income) and "Ausgaben" (Planned Expenses) with auto-sums.

   - Highlighted "Saldo" = Einnahmen - Ausgaben.

   - "Sparplan" section where users add saving goals with percentage splits (%) and priority tags (e.g., "sehr sehr wichtig", "wichtig", "nicht so wichtig"). Automatically calculate the Euro value for each goal based on the Saldo.



4. **Wish list:**

   - Simple list of items with Name, Estimated Price (Ca. € - optional), and Priority Color/Number (1 = Red, 2 = Yellow, 3 = Green, 4 = Blue).

   - Show an auto-calculated "SUMME ≈" at the bottom and allow filtering or sorting by priority.



Include an intuitive "+" button on each tab to quickly add new rows.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/dbf674cd-06c4-51e9-a867-1d8109e8027d).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
