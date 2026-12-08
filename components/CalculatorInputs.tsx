'use client'

import * as React from 'react'
import type { CalculatorInputs as Inputs } from '@/lib/formulas'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

// Controlled form. Emits onSubmit(inputs) on button click — never on change
// Deliberately no live-update: results recalculate on submit, not on keystroke.
// Fields are declared here rather than inferred, so the form stays typed.
//
// Composed from shadcn primitives (Input, Label, Select, Button) so theme
// tokens flow from app/globals.css. Hugo overrides those tokens via DESIGN.md.

// Phone sizing (48px fields, 16px text so iOS never zooms on focus) lives in
// the ui primitives. Here the fields pair up in two rows so the whole form
// and its button fit one phone screen.
// Passed to the Select as `items` too, so the closed trigger shows the label
// ("Cold winter") rather than the raw value ("cold-winter").
const CLIMATES: Record<string, string> = {
  'cold-winter': 'Cold winter',
  'mild-winter': 'Mild winter',
  temperate: 'Temperate',
  'hot-summer': 'Hot summer',
  'humid-coastal': 'Humid coastal',
}

export function CalculatorInputs({
  onSubmit,
  disabled,
}: {
  onSubmit: (inputs: Inputs) => void
  disabled?: boolean
}) {
  const [floorSqFt, setFloorSqFt] = React.useState('')
  const [flockSize, setFlockSize] = React.useState('')
  const [climateZone, setClimateZone] = React.useState('temperate')

  function handle(e: React.FormEvent) {
    e.preventDefault()
    onSubmit({
      floorSqFt: Number(floorSqFt) || 0,
      flockSize: Number(flockSize) || 0,
      climateZone,
    })
  }

  return (
    <form onSubmit={handle} className="@container max-w-md space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="calc-floor-sqft">Floor area (sq ft)</Label>
          <Input
            id="calc-floor-sqft"
            type="number"
            inputMode="numeric"
            enterKeyHint="next"
            autoComplete="off"
            value={floorSqFt}
            onChange={(e) => setFloorSqFt(e.target.value)}
            required
            min={1}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="calc-flock-size">Flock size</Label>
          <Input
            id="calc-flock-size"
            type="number"
            inputMode="numeric"
            enterKeyHint="done"
            autoComplete="off"
            value={flockSize}
            onChange={(e) => setFlockSize(e.target.value)}
            required
            min={1}
          />
        </div>
      </div>
      {/* Climate shares a row with Calculate, so the button is on screen
          whenever the last field is. In a form narrower than 17rem (the guide
          page's inset box on a small phone) the select would clip "Humid
          coastal", so the pair stacks and the button goes full width. */}
      <div className="grid grid-cols-1 items-end gap-3 @[17rem]:grid-cols-[minmax(0,1fr)_auto]">
        <div className="space-y-1.5">
          <Label htmlFor="calc-climate">Climate</Label>
          <Select
            items={CLIMATES}
            value={climateZone}
            onValueChange={(v) => setClimateZone(v ?? 'temperate')}
          >
            <SelectTrigger id="calc-climate" className="w-full">
              <SelectValue placeholder="Select climate" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(CLIMATES).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button type="submit" disabled={disabled} className="px-4 sm:min-w-36">
          Calculate
        </Button>
      </div>
    </form>
  )
}
