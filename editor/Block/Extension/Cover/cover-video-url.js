// @ts-check

import { BlockControls, InspectorControls } from "@wordpress/block-editor";
import {
  Button,
  Dropdown,
  Notice,
  PanelBody,
  TextControl,
  ToolbarButton,
  ToolbarGroup,
} from "@wordpress/components";
import { createHigherOrderComponent } from "@wordpress/compose";
import { useEffect, useState } from "@wordpress/element";
import { addFilter } from "@wordpress/hooks";
import { __ } from "@wordpress/i18n";

/**
 * @param {string} value
 */
function isValidVideoUrl(value) {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Mirrors core/cover's state reset when switching to a video background, without a library ID.
 * @param {string} url
 */
function videoAttributes(url) {
  return {
    url,
    id: undefined,
    backgroundType: "video",
    useFeaturedImage: false,
    hasParallax: undefined,
    isRepeated: undefined,
    alt: "",
  };
}

/**
 * @param {{ attributes: any; setAttributes: Function; onDone?: () => void }} props
 */
function VideoUrlForm({ attributes, setAttributes, onDone }) {
  const isExternalVideo =
    attributes.backgroundType === "video" && !attributes.id;
  const [value, setValue] = useState(
    isExternalVideo ? attributes.url || "" : "",
  );
  const [error, setError] = useState("");

  useEffect(() => {
    setValue(isExternalVideo ? attributes.url || "" : "");
    setError("");
  }, [attributes.url, isExternalVideo]);

  /**
   * @param {any} event
   */
  function handleSubmit(event) {
    event.preventDefault();
    const url = value.trim();

    if (!isValidVideoUrl(url)) {
      setError(__("Enter a valid http:// or https:// URL."));
      return;
    }

    setError("");
    setAttributes(videoAttributes(url));
    onDone?.();
  }

  function handleRemove() {
    setValue("");
    setError("");
    setAttributes({
      url: undefined,
      id: undefined,
      backgroundType: undefined,
    });
    onDone?.();
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <TextControl
        label={__("Video file URL")}
        help={__("Direct link to an .mp4 or .webm file (not an embed).")}
        type="url"
        value={value}
        onChange={(/** @type {string} */ nextValue) => {
          setValue(nextValue);
          if (error) {
            setError("");
          }
        }}
        placeholder="https://example.cloudfront.net/video.mp4"
      />
      {error && (
        <Notice status="error" isDismissible={false}>
          {error}
        </Notice>
      )}
      <div style={{ marginTop: "8px", display: "flex", gap: "8px" }}>
        <Button variant="primary" type="submit">
          {__("Use video")}
        </Button>
        {isExternalVideo && (
          <Button variant="tertiary" isDestructive onClick={handleRemove}>
            {__("Remove")}
          </Button>
        )}
      </div>
    </form>
  );
}

/**
 * @param {{ attributes: any; setAttributes: Function }} props
 */
function ToolbarControl({ attributes, setAttributes }) {
  return (
    <ToolbarGroup>
      <Dropdown
        popoverProps={{ placement: "bottom-start" }}
        renderToggle={({ isOpen, onToggle }) => (
          <ToolbarButton
            icon="format-video"
            label={__("Video from URL")}
            isPressed={isOpen}
            aria-expanded={isOpen}
            onClick={onToggle}
          />
        )}
        renderContent={({ onClose }) => (
          <div style={{ padding: "16px", width: "320px" }}>
            <VideoUrlForm
              attributes={attributes}
              setAttributes={setAttributes}
              onDone={onClose}
            />
          </div>
        )}
      />
    </ToolbarGroup>
  );
}

const withCoverVideoUrl = createHigherOrderComponent(
  (/** @type {any} */ BlockEdit) => {
    return (/** @type {any} */ props) => {
      if (props.name !== "core/cover") {
        return <BlockEdit {...props} />;
      }

      const { attributes, setAttributes } = props;

      return (
        <>
          <BlockEdit {...props} />
          <BlockControls group="other">
            <ToolbarControl
              attributes={attributes}
              setAttributes={setAttributes}
            />
          </BlockControls>
          <InspectorControls>
            <PanelBody title={__("Video from URL")} initialOpen={false}>
              <VideoUrlForm
                attributes={attributes}
                setAttributes={setAttributes}
              />
            </PanelBody>
          </InspectorControls>
        </>
      );
    };
  },
  "withCoverVideoUrl",
);

let started = false;

/**
 * Adds a direct video URL input to core/cover in both the block toolbar and inspector sidebar.
 */
export function initCoverVideoUrl() {
  if (started) return;
  started = true;

  addFilter(
    "editor.BlockEdit",
    "ideasonpurpose/cover-video-url/controls",
    withCoverVideoUrl,
  );
}
