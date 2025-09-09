Here’s a polished, full README with **tech stack, benefits, and instructions** included:

---

# Nordic Book List Plugin

This WordPress plugin displays a dynamic book list using a React application and wordpress api.
## Technology Stack

* **React** – modern, fast, component-based UI.
* **Vite** – lightning-fast build tool and development server.
* **Tailwind CSS** – utility-first CSS framework for easy styling.
* **WordPress Shortcodes** – easy integration into pages or posts.
* **REST API** – plugin fetches book data via WordPress REST endpoints.

## Benefits

* **Dynamic and interactive** – users can interact with the book list without page reloads.
* **Modern front-end** – uses React and Tailwind CSS for a clean and responsive UI.
* **Easy to install** – simple copy-paste into WordPress plugins folder and activate.
* **Shortcode-friendly** – can be added to any page or post using `[book-list-root]`.
* **Flexible for developers** – easy to update React code and rebuild the plugin assets.

## Installation

1. Copy the **plugin folder** into your WordPress `wp-content/plugins` directory.
2. Activate the plugin from the WordPress admin panel.

## Usage

1. Create a new page in WordPress.
2. Insert the following shortcode into the page content:

```
[book-list-root]
```

The React app will render the book list on that page.

## Developer / Build Instructions

To update the plugin with new React code:

1. Make your changes in the `src` folder (React code).
2. Run the Vite build:

```bash
npm install      # if dependencies are not installed
npm run build    # build the React app
```

3. Copy the generated `dist/assets` folder **next to the main PHP plugin file**.

    * This ensures WordPress can enqueue the updated JS and CSS files.

