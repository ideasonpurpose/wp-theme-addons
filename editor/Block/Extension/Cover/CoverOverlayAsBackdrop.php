<?php

/**
 * This file is part of the WordPress Theme Addons.
 * @link https://github.com/ideasonpurpose/wp-theme-addons
 */

namespace IdeasOnPurpose\WP\Theme\Addons\Block\Extension\Cover;

class CoverOverlayAsBackdrop
{
    public function __construct()
    {
        add_action('wp_enqueue_scripts', [$this, 'enqueue_styles']);
    }

    /**
     * Inline the same CSS the editor imports. Construction is the opt-in,
     * so this runs on wp_enqueue_scripts and prints in the head.
     */
    public function enqueue_styles()
    {
        static $done = false;
        if ($done) {
            return;
        }
        $done = true;

        $css = file_get_contents(__DIR__ . '/cover-overlay-as-backdrop.css');
        if (!$css) {
            return;
        }

        wp_register_style('iop-cover-overlay-as-backdrop', false);
        wp_add_inline_style('iop-cover-overlay-as-backdrop', $css);
        wp_enqueue_style('iop-cover-overlay-as-backdrop');
    }
}
