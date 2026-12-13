import { expect, test } from 'vitest'
import { looks } from '~/entities/look/look'
import { salon } from '~/entities/salon/salon'
import { steps } from './steps'

test('StepsFollowSpecOrder', () =>
  expect(steps().map((step) => step.name)).toEqual([
    'Coupe',
    'Couleur',
    'Balayage',
    'Brillance',
    'Prothésiste ongulaire',
    'Soins esthétiques',
  ]))

test('StepsNameTheLookThatIllustratesThem', () =>
  expect(steps().map((step) => step.look)).toEqual(looks().map((look) => look.step)))

test('IndependentStepsLinkTheirMember', () => {
  const links = steps().flatMap((step) => (step.kind === 'independent' ? [step.link] : []))
  const members = salon().team.flatMap((member) => (member.kind === 'independent' ? [member.link] : []))
  expect(links).toEqual(members)
})

test('TreatmentStepsStartAtCheapestLength', () => {
  const amounts = steps().flatMap((step) => (step.kind === 'treatment' ? [step.amount] : []))
  expect(amounts).toEqual([3200, 4800, 6200])
})
