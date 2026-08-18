// SPDX-FileCopyrightText: Copyright (c) 2025-2026, NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import { render, screen } from '@/test-utils'
import userEvent from '@testing-library/user-event'
import { vi, describe, test, expect, beforeEach } from 'vitest'
import { DeepResearchRail } from './DeepResearchRail'

const mockOpenRightPanel = vi.fn()
const mockCloseRightPanel = vi.fn()
let mockRightPanel: string | null = null

const railState = () => ({
  rightPanel: mockRightPanel,
  openRightPanel: mockOpenRightPanel,
  closeRightPanel: mockCloseRightPanel,
})

vi.mock('../store', () => ({
  useLayoutStore: Object.assign(
    vi.fn((selector?: (s: ReturnType<typeof railState>) => unknown) => {
      const state = railState()
      return selector ? selector(state) : state
    }),
    { getState: () => railState() }
  ),
}))

const ITEM_LABELS = ['Data Sources', 'Citations', 'Research', 'Artifacts', 'Thinking']

describe('DeepResearchRail', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockRightPanel = null
  })

  test('renders the header and all five nav items', () => {
    render(<DeepResearchRail isAuthenticated={true} />)

    expect(screen.getByText('Deep Research')).toBeInTheDocument()
    for (const label of ITEM_LABELS) {
      expect(screen.getByRole('button', { name: label })).toBeInTheDocument()
    }
  })

  test('renders items in order with Thinking pinned at the bottom', () => {
    render(<DeepResearchRail isAuthenticated={true} />)

    const buttons = screen.getAllByRole('button').map((b) => b.getAttribute('aria-label'))
    expect(buttons).toEqual(ITEM_LABELS)
    expect(buttons[buttons.length - 1]).toBe('Thinking')
  })

  test('opens the matching panel when an item is clicked', async () => {
    const user = userEvent.setup()
    render(<DeepResearchRail isAuthenticated={true} />)

    await user.click(screen.getByRole('button', { name: 'Citations' }))
    expect(mockOpenRightPanel).toHaveBeenCalledWith('citations')

    await user.click(screen.getByRole('button', { name: 'Thinking' }))
    expect(mockOpenRightPanel).toHaveBeenCalledWith('thinking')
  })

  test('highlights the active item', () => {
    mockRightPanel = 'research'
    render(<DeepResearchRail isAuthenticated={true} />)

    expect(screen.getByRole('button', { name: 'Research' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: 'Citations' })).toHaveAttribute(
      'aria-pressed',
      'false'
    )
  })

  test('clicking the active item closes its panel (toggle)', async () => {
    mockRightPanel = 'artifacts'
    const user = userEvent.setup()
    render(<DeepResearchRail isAuthenticated={true} />)

    await user.click(screen.getByRole('button', { name: 'Artifacts' }))

    expect(mockCloseRightPanel).toHaveBeenCalled()
    expect(mockOpenRightPanel).not.toHaveBeenCalled()
  })

  test('disables items and does nothing when unauthenticated', async () => {
    const user = userEvent.setup()
    render(<DeepResearchRail isAuthenticated={false} />)

    const item = screen.getByRole('button', { name: 'Data Sources' })
    expect(item).toBeDisabled()

    await user.click(item)
    expect(mockOpenRightPanel).not.toHaveBeenCalled()
    expect(mockCloseRightPanel).not.toHaveBeenCalled()
  })
})
