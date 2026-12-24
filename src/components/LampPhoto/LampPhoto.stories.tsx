import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, waitFor } from "storybook/test";
import { Button } from "@/components/Button/Button";
import { walnutDeskLamp } from "@/config/products";
import { LampPhoto } from "./LampPhoto";

const { images, imageAlt } = walnutDeskLamp;
const frame = { width: "325px", height: "410px" };

const meta = {
  title: "Components/LampPhoto",
  component: LampPhoto,
  args: { images, light: "on", alt: imageAlt, sizes: "325px" },
  render: (args) => (
    <div style={frame}>
      <LampPhoto {...args} />
    </div>
  ),
} satisfies Meta<typeof LampPhoto>;

export default meta;

type Story = StoryObj<typeof meta>;

// Lit: the payment has been received.
export const On: Story = {
  play: async ({ canvas, canvasElement }) => {
    // Three photos are stacked up, but only one is described.
    const photos = [...canvasElement.querySelectorAll("img")];
    await expect(photos).toHaveLength(3);
    await expect(canvas.getAllByRole("img")).toHaveLength(1);
    await expect(canvas.getByRole("img")).toHaveAccessibleName(imageAlt);

    // Every photo really loads, and they are all the same shape.
    await waitFor(() => expect(photos.every((photo) => photo.naturalWidth > 0)).toBe(true));
    const shapes = photos.map((photo) => (photo.naturalWidth / photo.naturalHeight).toFixed(2));
    await expect(new Set(shapes).size).toBe(1);
  },
};

// Dim: we are still waiting for an answer.
export const Dim: Story = { args: { light: "dim" } };

// Off: the payment did not go through.
export const Off: Story = { args: { light: "off" } };

function LampWithButtons() {
  const [light, setLight] = useState<"on" | "dim" | "off">("on");

  return (
    <div style={{ display: "grid", gap: "1rem", justifyItems: "start" }}>
      <div style={frame}>
        <LampPhoto images={images} light={light} alt={imageAlt} sizes="325px" />
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
        <Button onClick={() => setLight("on")}>On</Button>
        <Button onClick={() => setLight("dim")}>Dim</Button>
        <Button onClick={() => setLight("off")}>Off</Button>
      </div>
    </div>
  );
}

// Press the buttons to see one photo fade into the next.
export const Fading: Story = {
  render: () => <LampWithButtons />,
  play: async ({ canvas, canvasElement, userEvent }) => {
    // In the order they are stacked: off, dim, on.
    const opacities = () =>
      [...canvasElement.querySelectorAll("img")].map((photo) => getComputedStyle(photo).opacity);

    await expect(opacities()).toEqual(["1", "0", "1"]);

    await userEvent.click(canvas.getByRole("button", { name: "Dim" }));
    await waitFor(() => expect(opacities()).toEqual(["1", "1", "0"]), { timeout: 2000 });

    await userEvent.click(canvas.getByRole("button", { name: "Off" }));
    await waitFor(() => expect(opacities()).toEqual(["1", "0", "0"]), { timeout: 2000 });
  },
};
