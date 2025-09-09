<?php
/*
Plugin Name: Book List Plugin
Description: Display and manage a simple list of books via shortcode [book_list].
Version:     1.0.0
Author:      Mohammadreza Zaer mrzzrm27@gmail.com
*/

defined('ABSPATH') or die();

define('BOOK_LIST_PLUGIN_DIR', plugin_dir_path(__FILE__));
define('BOOK_LIST_PLUGIN_URL', plugin_dir_url(__FILE__));
define('BOOK_LIST_PLUGIN_VERSION', '1.0.0');

/**
 * Run on plugin activation: create table.
 */
register_activation_hook(__FILE__, 'mrz_nordic_install');
function mrz_nordic_install() {
    global $wpdb;
    $table = $wpdb->prefix . 'books';
    $charset = $wpdb->get_charset_collate();

    $sql = "CREATE TABLE {$table} (
      id INT NOT NULL AUTO_INCREMENT,
      title VARCHAR(255) NOT NULL,
      author VARCHAR(255) NOT NULL,
      published_year INT NOT NULL,
      PRIMARY KEY(id)
    ) {$charset};";

    require_once(ABSPATH . 'wp-admin/includes/upgrade.php');
    dbDelta($sql);
}

/**
 * Register REST API routes.
 */
add_action('rest_api_init', 'mrz_nordic_register_routes');
function mrz_nordic_register_routes() {
    register_rest_route('book-list/v1', '/books', [
        'methods'  => 'GET',
        'callback' => 'mrz_nordic_get_books',
    ]);
    register_rest_route('book-list/v1', '/books', [
        'methods'  => 'POST',
        'callback' => 'mrz_nordic_add_book',
        'permission_callback' => '__return_true',
    ]);
}

function mrz_nordic_get_books($req) {
    global $wpdb;
    $table = $wpdb->prefix . 'books';
    $rows  = $wpdb->get_results("SELECT id, title, author, published_year FROM {$table}", ARRAY_A);
    return rest_ensure_response($rows);
}

function mrz_nordic_add_book($req) {
    global $wpdb;
    $data = $req->get_json_params();

    // sanitize & validate
    $title = sanitize_text_field($data['title'] ?? '');
    $author = sanitize_text_field($data['author'] ?? '');
    $year = intval($data['published_year'] ?? 0);

    if (!$title || !$author || $year < 1) {
        return new WP_Error('invalid_data', 'Invalid input', ['status' => 400]);
    }

    $table = $wpdb->prefix . 'books';
    $inserted = $wpdb->insert(
        $table,
        [ 'title' => $title, 'author' => $author, 'published_year' => $year ],
        [ '%s', '%s', '%d' ]
    );
    if ($inserted) {
        return rest_ensure_response(['success' => true, 'id' => $wpdb->insert_id]);
    }
    return new WP_Error('db_error', 'Could not insert', ['status' => 500]);
}

/**
 * Shortcode [book_list]
 */
add_shortcode('book_list', 'mrz_nordic_shortcode');
function mrz_nordic_shortcode() {
	// enqueue compiled assets
	wp_enqueue_style(
		'mrz-nordic-tailwind',
		BOOK_LIST_PLUGIN_URL . 'dist/assets/index.css',
		[],
		BOOK_LIST_PLUGIN_VERSION
	);

	wp_enqueue_script(
		'mrz-nordic-react',
		BOOK_LIST_PLUGIN_URL . 'dist/assets/index.js',
		[],
		BOOK_LIST_PLUGIN_VERSION,
		true
	);

	// mark script as a module
	wp_script_add_data('mrz-nordic-react', 'type', 'module');

	// pass Rest URL & nonce to the JS
	wp_localize_script('mrz-nordic-react', 'BookListSettings', [
		'restUrl' => esc_url_raw(rest_url('book-list/v1/books')),
		'nonce'   => wp_create_nonce('wp_rest'),
	]);

	return '<div id="book-list-root"></div>';
}

//add_action( 'rest_api_init', function() {
//	remove_filter(
//		'rest_authentication_errors',
//		'rest_cookie_check_errors',
//		100
//	);
//}, 0 );
