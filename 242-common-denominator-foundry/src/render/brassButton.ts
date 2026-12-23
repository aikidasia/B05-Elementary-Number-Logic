import Phaser from 'phaser';

export type ButtonVariant = 'primary' | 'secondary' | 'amethyst' | 'sapphire' | 'icon';

export interface BrassButtonOptions {
  label: string;
  width: number;
  height: number;
  variant?: ButtonVariant;
  fontSize?: number;
  onClick: () => void;
}

const VARIANT_PALETTE: Record<
  ButtonVariant,
  { fill: number; hover: number; border: number; text: string }
> = {
  primary: {
    fill: 0x8f5622,
    hover: 0xb36d2d,
    border: 0xffd166,
    text: '#fff8e7',
  },
  secondary: {
    fill: 0x222938,
    hover: 0x2f394e,
    border: 0xb88b55,
    text: '#e8dec8',
  },
  amethyst: {
    fill: 0x4c1d73,
    hover: 0x672999,
    border: 0xd8a6ff,
    text: '#f8ecff',
  },
  sapphire: {
    fill: 0x104785,
    hover: 0x1861b3,
    border: 0x8ce5ff,
    text: '#ebfaff',
  },
  icon: {
    fill: 0x1c2230,
    hover: 0x2a3347,
    border: 0xc99658,
    text: '#f6ebd4',
  },
};

export class BrassButton {
  public readonly container: Phaser.GameObjects.Container;
  private readonly bg: Phaser.GameObjects.Graphics;
  private readonly labelText: Phaser.GameObjects.Text;
  private readonly hitZone: Phaser.GameObjects.Zone;

  private w: number;
  private h: number;
  private variant: ButtonVariant;
  private hovered = false;
  private pressed = false;
  private highlighted = false;
  private disabled = false;

  constructor(scene: Phaser.Scene, opts: BrassButtonOptions) {
    this.w = opts.width;
    this.h = opts.height;
    this.variant = opts.variant ?? 'secondary';

    this.container = scene.add.container(0, 0);
    this.bg = scene.add.graphics();
    this.labelText = scene.add
      .text(0, 0, opts.label, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: `${opts.fontSize ?? 16}px`,
        color: VARIANT_PALETTE[this.variant].text,
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    const hitW = Math.max(44, this.w);
    const hitH = Math.max(44, this.h);
    this.hitZone = scene.add.zone(0, 0, hitW, hitH).setInteractive({ useHandCursor: true });

    this.hitZone.on('pointerover', () => {
      if (this.disabled) return;
      this.hovered = true;
      this.redraw();
    });
    this.hitZone.on('pointerout', () => {
      this.hovered = false;
      this.pressed = false;
      this.container.setScale(1);
      this.redraw();
    });
    this.hitZone.on('pointerdown', () => {
      if (this.disabled) return;
      this.pressed = true;
      this.container.setScale(0.95);
      this.redraw();
    });
    this.hitZone.on('pointerup', () => {
      if (this.disabled) return;
      const wasPressed = this.pressed;
      this.pressed = false;
      this.container.setScale(1);
      this.redraw();
      if (wasPressed) {
        opts.onClick();
      }
    });

    this.container.add([this.bg, this.labelText, this.hitZone]);
    this.redraw();
  }

  public setPosition(x: number, y: number): this {
    this.container.setPosition(x, y);
    return this;
  }

  public setSize(w: number, h: number, fontSize?: number): this {
    this.w = Math.round(w);
    this.h = Math.round(h);
    this.hitZone.setSize(Math.max(44, this.w), Math.max(44, this.h));
    if (fontSize !== undefined) {
      this.labelText.setFontSize(`${fontSize}px`);
    }
    this.redraw();
    return this;
  }

  public setLabel(label: string): this {
    this.labelText.setText(label);
    return this;
  }

  public setVariant(variant: ButtonVariant): this {
    this.variant = variant;
    this.labelText.setColor(VARIANT_PALETTE[variant].text);
    this.redraw();
    return this;
  }

  public setHighlighted(highlighted: boolean): this {
    if (this.highlighted !== highlighted) {
      this.highlighted = highlighted;
      this.redraw();
    }
    return this;
  }

  public setDisabled(disabled: boolean): this {
    this.disabled = disabled;
    this.container.setAlpha(disabled ? 0.45 : 1);
    this.redraw();
    return this;
  }

  public setVisible(visible: boolean): this {
    this.container.setVisible(visible);
    return this;
  }

  private redraw(): void {
    const g = this.bg;
    g.clear();
    const p = VARIANT_PALETTE[this.variant];
    const hw = this.w / 2;
    const hh = this.h / 2;
    const radius = Math.min(10, Math.round(this.h * 0.28));

    if (this.highlighted && !this.disabled) {
      g.fillStyle(0xffd166, 0.24);
      g.fillRoundedRect(-hw - 5, -hh - 5, this.w + 10, this.h + 10, radius + 3);
    }

    // Drop shadow
    g.fillStyle(0x080a0f, 0.72);
    g.fillRoundedRect(-hw, -hh + 3, this.w, this.h, radius);

    // Main fill
    const fillCol = this.hovered && !this.disabled ? p.hover : p.fill;
    g.fillStyle(fillCol, 0.96);
    g.fillRoundedRect(-hw, -hh, this.w, this.h, radius);

    // Top warm specular gleam
    g.fillStyle(0xffffff, this.pressed ? 0.05 : 0.14);
    g.fillRoundedRect(-hw + 2, -hh + 2, this.w - 4, Math.max(4, this.h * 0.34), Math.max(3, radius - 2));

    // Crisp brass border
    g.lineStyle(this.highlighted ? 2.4 : 1.7, this.highlighted ? 0xffe493 : p.border, 0.95);
    g.strokeRoundedRect(-hw, -hh, this.w, this.h, radius);
  }
}
