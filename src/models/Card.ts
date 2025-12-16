export type CardColor = 'red' | 'blue' | 'gray';

export interface CardRole {
  name?: string;
  description?: string;
  color: CardColor;
}
