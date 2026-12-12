import type { Deal, DealStage } from '../types'

export const STAGE_PROBABILITY: Record<DealStage, number> = {
  Lead: 10,
  Qualified: 25,
  Proposal: 50,
  Negotiation: 75,
  Won: 100,
  Lost: 0,
}

export const isClosedStage = (stage: DealStage) => stage === 'Won' || stage === 'Lost'
export const isOpen = (deal: Deal) => !isClosedStage(deal.stage)

export const sumValue = (deals: Deal[]) => deals.reduce((total, deal) => total + deal.value, 0)
export const sumWeighted = (deals: Deal[]) =>
  deals.reduce((total, deal) => total + (deal.value * deal.probability) / 100, 0)
