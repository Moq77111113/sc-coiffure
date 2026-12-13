import type { StepName } from '~/entities/look/look'
import { startingAmount, treatments, type Treatment } from '~/entities/price/catalogue'
import { salon, type Craft, type Member } from '~/entities/salon/salon'

export type Step =
  | { kind: 'treatment'; look: StepName; name: string; line: string; amount: number }
  | { kind: 'product'; look: StepName; name: string; line: string }
  | { kind: 'independent'; look: StepName; name: string; line: string; link: string }

type Independent = Extract<Member, { kind: 'independent' }>

export function steps(): Step[] {
  return [
    treatment('coupe', 'Coupe', 'Shampooing, coupe, brushing', 'Shampooing coupe brushing'),
    treatment('couleur', 'Couleur', 'Coloration, coupe et brushing', 'Shampooing coupe couleur avec ammoniaque'),
    treatment('balayage', 'Balayage', '	Éclaircissement et soin', 'Shampooing coupe balayage soin'),
    { kind: 'product', look: 'brillance', name: 'Brillance', line: 'Coiffants Color Wow, en vente au salon' },
    independent('ongles', 'Prothésiste ongulaire', 'ongles'),
    independent('esthetique', 'Soins esthétiques', 'esthetique'),
  ]
}

function treatment(look: StepName, name: string, line: string, treatmentName: string): Step {
  return { kind: 'treatment', look, name, line, amount: startingAmount(treatmentNamed(treatmentName)) }
}

function independent(look: StepName, name: string, craft: Craft): Step {
  const member = independentFor(craft)
  return { kind: 'independent', look, name, line: `Avec notre partenaire ${member.name}`, link: member.link }
}

function treatmentNamed(name: string): Treatment {
  const found = treatments().find((treatment) => treatment.name === name)
  if (!found) {
    throw new Error(`missing treatment ${name}`)
  }
  return found
}

function independentFor(craft: Craft): Independent {
  const found = salon().team.find(
    (member): member is Independent => member.kind === 'independent' && member.craft === craft,
  )
  if (!found) {
    throw new Error(`missing independent for ${craft}`)
  }
  return found
}
