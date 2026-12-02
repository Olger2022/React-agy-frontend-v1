import React from 'react';
import { Card } from '../../components/common/ui/Card';
import { Button } from '../../components/common/ui/Button';

/**
 * QuickLoginCards – placeholder component shown on the login page.
 * It renders a few cards with example login providers (Google, Github, etc.).
 * Replace with real OAuth integration later.
 */
export const QuickLoginCards: React.FC = () => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    {["Google", "GitHub", "Facebook"].map((provider) => (
      <Card key={provider} className="p-4 text-center">
        <h3 className="text-lg font-medium mb-2">{provider}</h3>
        <Button className="w-full">Ingresar con {provider}</Button>
      </Card>
    ))}
  </div>
);

export default QuickLoginCards;
