<?php

/**
 * This file is part of the WordPress Theme Addons.
 * @link https://github.com/ideasonpurpose/wp-theme-addons
 */

namespace IdeasOnPurpose\WP\Theme\Addons\Block\Extension\Button;

/**
 * Front-end render for the core/button `buttonIcon` attribute.
 *
 * The picker stores only a slug, this filter writes `--button-icon:
 * var(--i-{slug})` onto the wrapper, and one shared SCSS rule uses that
 * custom property as `mask-image`. No per-icon CSS rules are required.
 *
 * The saved block markup still carries only `iop-button-icon icon-{slug}`
 * classes (no inline style), so existing content stays valid and `wp_kses`
 * cannot strip the custom property.
 */
class ButtonIcon
{
    public function __construct()
    {
        add_filter('render_block_core/button', [$this, 'render_block'], 10, 2);
    }

    /**
     * @param string $block_content Rendered block HTML.
     * @param array  $block         Parsed block, including attributes.
     * @return string
     */
    public function render_block($block_content, $block)
    {
        $icon = sanitize_key($block['attrs']['buttonIcon'] ?? '');
        if ($icon === '' || $block_content === '') {
            return $block_content;
        }

        $tags = new \WP_HTML_Tag_Processor($block_content);
        if (!$tags->next_tag()) {
            return $block_content;
        }

        $class = $tags->get_attribute('class');
        $classes = is_string($class) ? preg_split('/\s+/', $class, -1, PREG_SPLIT_NO_EMPTY) : [];

        foreach (['iop-button-icon', "icon-{$icon}"] as $name) {
            if (!in_array($name, $classes, true)) {
                $classes[] = $name;
            }
        }
        $tags->set_attribute('class', implode(' ', $classes));

        $declaration = "--button-icon: var(--i-{$icon})";
        $style = $tags->get_attribute('style');
        $style = is_string($style) ? trim($style) : '';
        $style = preg_replace('/(?:^|;)\s*--button-icon\s*:[^;]*/i', '', $style);
        $style = trim($style, " \t\n\r;");
        $tags->set_attribute(
            'style',
            $style === '' ? "{$declaration};" : "{$style}; {$declaration};",
        );

        return $tags->get_updated_html();
    }
}
