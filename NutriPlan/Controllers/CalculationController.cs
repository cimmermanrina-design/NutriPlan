using Microsoft.AspNetCore.Mvc;
using NutriPlan.Models;
using NutriPlan.Services;

namespace NutriPlan.Controllers
{
    /// <summary>
    /// Контроллер расчёта и сохранения пищевой ценности блюд.
    /// </summary>
    [ApiController]
    [Route("api/[controller]")]
    [ResponseCache(NoStore = true, Location = ResponseCacheLocation.None)]
    public class CalculationController : ControllerBase
    {
        private readonly CalculationService _calculationService;
        private readonly DishStorageService _dishStorageService;
        private readonly VisitorService _visitorService;

        public CalculationController(
            CalculationService calculationService,
            DishStorageService dishStorageService,
            VisitorService visitorService)
        {
            _calculationService = calculationService;
            _dishStorageService = dishStorageService;
            _visitorService = visitorService;
        }

        /// <summary>
        /// Получение списка сохранённых блюд.
        /// </summary>
        /// <remarks>
        /// Возвращает блюда, сохранённые в рацион
        /// текущего посетителя.
        /// </remarks>
        /// <response code="200">
        /// Список блюд успешно получен.
        /// </response>
        [HttpGet]
        [ProducesResponseType(typeof(List<CalculationResult>), 200)]
        public async Task<ActionResult<List<CalculationResult>>> Get()
        {
            var ownerKey = _visitorService.GetOwnerKey(HttpContext);

            var dishes = await _dishStorageService.GetAsync(ownerKey);

            return Ok(dishes);
        }

        /// <summary>
        /// Расчёт пищевой ценности блюда без сохранения.
        /// </summary>
        /// <remarks>
        /// Рассчитывает калорийность, количество белков,
        /// жиров и углеводов на основе состава блюда.
        /// Результат не добавляется в рацион.
        /// </remarks>
        /// <param name="request">
        /// Название блюда и список его ингредиентов.
        /// </param>
        /// <response code="200">
        /// Расчёт успешно выполнен.
        /// </response>
        /// <response code="400">
        /// Переданы некорректные входные данные.
        /// </response>
        [HttpPost]
        [ProducesResponseType(typeof(CalculationResult), 200)]
        [ProducesResponseType(400)]
        public ActionResult<CalculationResult> Post(
            [FromBody] CalculationRequest request)
        {
            try
            {
                var result = _calculationService.Calculate(
                    request.DishName,
                    request.Ingredients);

                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return Problem(
                    statusCode: 400,
                    title: "Ошибка расчёта",
                    detail: ex.Message);
            }
        }

        /// <summary>
        /// Расчёт и сохранение блюда в рацион.
        /// </summary>
        /// <remarks>
        /// Рассчитывает пищевую ценность блюда
        /// и сохраняет его вместе с ингредиентами
        /// в рацион текущего посетителя.
        /// </remarks>
        /// <param name="request">
        /// Название блюда и список его ингредиентов.
        /// </param>
        /// <response code="200">
        /// Блюдо успешно сохранено.
        /// </response>
        /// <response code="400">
        /// Переданы некорректные входные данные.
        /// </response>
        [HttpPost("save")]
        [ProducesResponseType(typeof(CalculationResult), 200)]
        [ProducesResponseType(400)]
        public async Task<ActionResult<CalculationResult>> Save(
            [FromBody] CalculationRequest request)
        {
            try
            {
                var result = _calculationService.Calculate(
                    request.DishName,
                    request.Ingredients);

                var ownerKey =
                    _visitorService.GetOwnerKey(HttpContext);

                var savedDish = await _dishStorageService.SaveAsync(
                    ownerKey,
                    result,
                    request.Ingredients);

                return Ok(savedDish);
            }
            catch (ArgumentException ex)
            {
                return Problem(
                    statusCode: 400,
                    title: "Ошибка сохранения блюда",
                    detail: ex.Message);
            }
        }

        /// <summary>
        /// Удаление блюда из рациона.
        /// </summary>
        /// <remarks>
        /// Удаляет блюдо, принадлежащее текущему посетителю.
        /// </remarks>
        /// <param name="id">
        /// Идентификатор сохранённого блюда.
        /// </param>
        /// <response code="204">
        /// Блюдо успешно удалено.
        /// </response>
        /// <response code="404">
        /// Блюдо не найдено в рационе посетителя.
        /// </response>
        [HttpDelete("{id}")]
        [ProducesResponseType(204)]
        [ProducesResponseType(404)]
        public async Task<IActionResult> Delete(int id)
        {
            var ownerKey = _visitorService.GetOwnerKey(HttpContext);

            var deleted = await _dishStorageService.DeleteAsync(
                ownerKey,
                id);

            if (!deleted)
            {
                return NotFound();
            }

            return NoContent();
        }
    }

    /// <summary>
    /// Модель запроса на расчёт пищевой ценности блюда.
    /// </summary>
    public class CalculationRequest
    {
        /// <summary>
        /// Название блюда.
        /// </summary>
        public string DishName { get; set; } = string.Empty;

        /// <summary>
        /// Список ингредиентов блюда.
        /// </summary>
        public List<Ingredient> Ingredients { get; set; } = new();
    }
}