<?php

namespace Database\Seeders;

use Database\Seeders\ShopeeCatalogSeeder;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            SevineRolePermissionSeeder::class,
            SevineContentSeeder::class,
            ShopeeCatalogSeeder::class,
        ]);
    }
}
