<?php

declare(strict_types=1);

namespace oat\parccTei\migrations;

use Doctrine\DBAL\Schema\Schema;
use oat\parccTei\scripts\install\RegisterGraphFunctionInteraction;
use oat\tao\scripts\tools\migrations\AbstractMigration;

// phpcs:disable Squiz.Classes.ValidClassName
final class Version202612081945003025_parccTei extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Register Graphing Function PCI 1.0.2 to preserve points when axis ranges change';
    }

    public function up(Schema $schema): void
    {
        $this->addReport($this->propagate(new RegisterGraphFunctionInteraction())(['1.0.2']));
    }

    public function down(Schema $schema): void
    {
        $this->throwIrreversibleMigrationException();
    }
}
