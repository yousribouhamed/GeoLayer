"use client";

import { LayoutPanel } from "@astryxdesign/core/Layout";
import { VStack } from "@astryxdesign/core/Stack";
import { Button } from "@astryxdesign/core/Button";
import { Text } from "@astryxdesign/core/Text";
import { EmptyState } from "@astryxdesign/core/EmptyState";
import { Divider } from "@astryxdesign/core/Divider";
import { useEditorStore } from "../store";

const TYPE_LABEL: Record<string, string> = {
  marker: "Marker",
  route: "Route",
  label: "Label",
  countryHighlight: "Region",
  map: "Map",
  geoJson: "GeoJSON",
  shape: "Shape",
  image: "Image",
};

/**
 * Right panel: the layer list (select + delete). A full property inspector that
 * switches on the layer's discriminated `type` arrives in M4.
 */
export function EditorLayersPanel() {
  const layers = useEditorStore((s) => s.project.layers);
  const selectedId = useEditorStore((s) => s.selectedLayerId);
  const selectLayer = useEditorStore((s) => s.selectLayer);
  const deleteSelected = useEditorStore((s) => s.deleteSelected);

  return (
    <LayoutPanel label="Layers" width={288} hasDivider padding={3}>
      <VStack gap={2}>
        <Text type="label">Layers</Text>
        {layers.length === 0 ? (
          <EmptyState
            isCompact
            title="No layers yet"
            description="Pick Add marker and click the map to drop points, then create a route."
          />
        ) : (
          <>
            <VStack gap={1}>
              {[...layers]
                .sort((a, b) => a.zIndex - b.zIndex)
                .map((layer) => (
                  <Button
                    key={layer.id}
                    label={`${TYPE_LABEL[layer.type] ?? layer.type} · ${layer.name}`}
                    size="sm"
                    variant={selectedId === layer.id ? "primary" : "ghost"}
                    onClick={() => selectLayer(layer.id)}
                  />
                ))}
            </VStack>
            <Divider />
            <Button
              label="Delete selected"
              size="sm"
              variant="destructive"
              isDisabled={!selectedId}
              onClick={deleteSelected}
            />
          </>
        )}
      </VStack>
    </LayoutPanel>
  );
}
