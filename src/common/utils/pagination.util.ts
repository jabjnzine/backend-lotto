import { PaginationDto, PaginationResult } from '../dto/pagination.dto';

export function paginate<T>(
  items: T[],
  paginationDto: PaginationDto,
): PaginationResult<T> {
  const page = paginationDto.page || 1;
  const limit = paginationDto.limit || 10;
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;

  const paginatedItems = items.slice(startIndex, endIndex);
  const totalPages = Math.ceil(items.length / limit);

  return {
    data: paginatedItems,
    meta: {
      page,
      limit,
      total: items.length,
      totalPages,
    },
  };
}

export async function paginateQuery<T>(
  queryBuilder: any,
  paginationDto: PaginationDto,
): Promise<PaginationResult<T>> {
  const page = paginationDto.page || 1;
  const limit = paginationDto.limit || 10;
  const skip = (page - 1) * limit;

  const [data, total] = await queryBuilder
    .skip(skip)
    .take(limit)
    .getManyAndCount();

  const totalPages = Math.ceil(total / limit);

  return {
    data,
    meta: {
      page,
      limit,
      total,
      totalPages,
    },
  };
}
