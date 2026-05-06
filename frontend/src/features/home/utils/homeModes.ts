import animalShelterIcon from '@/assets/images/home/place-animal-shelter.webp'
import postOfficeIcon from '@/assets/images/home/place-post-office.webp'
import townOfficeIcon from '@/assets/images/home/place-town-office.webp'

export type HomeModeOption = {
  id: 'pet' | 'mnist' | 'rag'
  to: string
  title: string
  iconSrc: string
  tone: 'featured' | 'default'
}

export const HOME_MODE_OPTIONS: HomeModeOption[] = [
  {
    id: 'pet',
    to: '/pet',
    title: '동물 보호소',
    iconSrc: animalShelterIcon,
    tone: 'featured',
  },
  {
    id: 'mnist',
    to: '/mnist',
    title: '우체국',
    iconSrc: postOfficeIcon,
    tone: 'default',
  },
  {
    id: 'rag',
    to: '/rag',
    title: '마을사무소',
    iconSrc: townOfficeIcon,
    tone: 'default',
  },
]
