import { startingAmount, treatments, type Treatment } from '~/entities/price/catalogue'
import { salon, type Craft, type Member } from '~/entities/salon/salon'

export type Step =
  | { kind: 'treatment'; name: string; line: string; amount: number }
  | { kind: 'product'; name: string; line: string }
  | { kind: 'independent'; name: string; line: string; link: string }

type Independent = Extract<Member, { kind: 'independent' }>

export function steps(): Step[] {
  return [
    treatment('Coupe', 'Shampooing, coupe, brushing', 'Shampooing coupe brushing'),
    treatment('Couleur', 'Avec ou sans ammoniaque', 'Shampooing coupe couleur avec ammoniaque'),
    treatment('Balayage', 'Pointes éclaircies, soin compris', 'Shampooing coupe balayage soin'),
    { kind: 'product', name: 'Brillance', line: 'Soins Color Wow, en vente au salon' },
    independent('Ongles', 'ongles'),
    independent('Esthétique', 'esthetique'),
  ]
}

function treatment(name: string, line: string, treatmentName: string): Step {
  return { kind: 'treatment', name, line, amount: startingAmount(treatmentNamed(treatmentName)) }
}

function independent(name: string, craft: Craft): Step {
  const member = independentFor(craft)
  return { kind: 'independent', name, line: `Avec ${member.name}, indépendante au salon`, link: member.link }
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
