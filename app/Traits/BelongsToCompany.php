<?php

namespace App\Traits;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/**
 * @mixin \Illuminate\Database\Eloquent\Model
 *
 * @method static void creating(\Closure|string $callback)
 * @method static void addGlobalScope(\Illuminate\Database\Eloquent\Scope|\Closure|string $scope, \Closure|null $implementation = null)
 */
trait BelongsToCompany
{
    public static function bootBelongsToCompany(): void
    {
        static::creating(function (Model $model) {
            if (empty($model->company_id) && app()->bound('currentCompanyId')) {
                $model->company_id = app('currentCompanyId');
            }
        });

        static::addGlobalScope('company', function (Builder $builder) {
            if (app()->bound('currentCompanyId')) {
                $builder->where($builder->getModel()->getTable() . '.company_id', app('currentCompanyId'));
            }
        });
    }
}
