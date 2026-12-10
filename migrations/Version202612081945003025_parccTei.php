<?php

/**
 * This program is free software; you can redistribute it and/or
 * modify it under the terms of the GNU General Public License
 * as published by the Free Software Foundation; under version 2
 * of the License (non-upgradable).
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program; if not, write to the Free Software
 * Foundation, Inc., 31 Milk Street, # 960789, Boston, MA 02196, USA.
 *
 * Copyright (c) 2026 (original work) Open Assessment Technologies SA;
 */

declare(strict_types=1);

namespace oat\parccTei\migrations;

use common_report_Report as Report;
use Doctrine\DBAL\Schema\Schema;
use oat\parccTei\scripts\install\RegisterGraphFunctionInteraction;
use oat\tao\scripts\tools\migrations\AbstractMigration;
use RuntimeException;

// phpcs:disable Squiz.Classes.ValidClassName
final class Version202612081945003025_parccTei extends AbstractMigration
{
    public function getDescription(): string
    {
        return 'Register Graphing Function PCI 1.0.2 to preserve points when axis ranges change';
    }

    public function up(Schema $schema): void
    {
        $report = $this->propagate(new RegisterGraphFunctionInteraction())(['1.0.2']);
        if ($report->getType() === Report::TYPE_ERROR) {
            throw new RuntimeException($report->getMessage());
        }
        $this->addReport($report);
    }

    public function down(Schema $schema): void
    {
        $this->throwIrreversibleMigrationException();
    }
}
