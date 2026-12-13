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
    public class CalculationController : ControllerBase
    {
        private readonly CalculationService _calculationService;

        private static readonly List<CalculationResult> _calculations = new();
        private static readonly object _lock = new();
        private static int _nextId = 1;

        public CalculationController(CalculationService calculationService)
        {
            _calculationService = calculationService;
        }

        /// <summary>
        /// Получение списка сохранённых блюд.
        /// </summary>
        /// <remarks>
        /// Возвращает блюда, сохранённые в рацион,
        /// с указанием их веса, калорийности, белков,
        /// жиров и углеводов.
        /// </remarks>
        /// <response code="200">
        /// Список блюд успешно получен.
        /// </response>
        [HttpGet]
        [ProducesResponseType(typeof(List<CalculationResult>), 200)]
        public ActionResult<List<CalculationResult>> Get()
        {
            lock (_lock)
            {
                return Ok(_calculations.ToList());
            }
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
        /// и добавляет результат в список сохранённых блюд.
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
        public ActionResult<CalculationResult> Save(
            [FromBody] CalculationRequest request)
        {
            try
            {
                var result = _calculationService.Calculate(
                    request.DishName,
                    request.Ingredients);

                lock (_lock)
                {
                    result.Id = _nextId++;
                    _calculations.Add(result);
                }

                return Ok(result);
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
        /// Удаляет сохранённое блюдо по его уникальному
        /// идентификатору.
        /// </remarks>
        /// <param name="id">
        /// Идентификатор сохранённого блюда.
        /// </param>
        /// <response code="204">
        /// Блюдо успешно удалено.
        /// </response>
        /// <response code="404">
        /// Блюдо с указанным идентификатором не найдено.
        /// </response>
        [HttpDelete("{id}")]
        [ProducesResponseType(204)]
        [ProducesResponseType(404)]
        public IActionResult Delete(int id)
        {
            lock (_lock)
            {
                var dish = _calculations.Find(
                    item => item.Id == id);

                if (dish == null)
                {
                    return NotFound();
                }

                _calculations.Remove(dish);

                return NoContent();
            }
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