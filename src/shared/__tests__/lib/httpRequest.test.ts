import { httpRequest } from "@/shared/lib/httpRequest";

describe('httpRequest', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  })

  it('deve retornar o json em caso de sucesso', async () => {
    const mockData = {
      results: [
        {
          id: 1,
          name: 'Rick Sanchez'
        }
      ]
    }

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue(mockData)
    }) as jest.Mock

    const result = await httpRequest.get('character')

    expect(global.fetch).toHaveBeenCalledTimes(1)
    expect(result).toEqual(mockData)
  })

  it('deve normalizar o caminho e serializar os filtros definidos', async () => {
    const mockData = { results: [] }

    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: jest.fn().mockResolvedValue(mockData)
    }) as jest.Mock

    const result = await httpRequest.get(
      '/character',
      {
        page: 2,
        status: '',
        active: true,
        optional: undefined
      },
      30
    )

    expect(global.fetch).toHaveBeenCalledWith(
      `${process.env.BASE_URL}/character?page=2&active=true`,
      expect.objectContaining({
        method: 'GET',
        next: { revalidate: 30 }
      })
    )
    expect(result).toEqual(mockData)
  })

  it('deve lançar erro quando a api retornar erro', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: jest.fn().mockResolvedValue({
        message: 'Personagem não encontrado'
      })
    }) as jest.Mock

    await expect(
      httpRequest.get('character')
    ).rejects.toThrow('Personagem não encontrado')
  })

  it('deve usar a mensagem padrão quando a resposta não contém uma mensagem', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: jest.fn().mockResolvedValue({})
    }) as jest.Mock

    await expect(
      httpRequest.get('character')
    ).rejects.toThrow('Houve um erro ao processar a requisição')
  })

  it('deve usar a mensagem padrão quando a resposta de erro é nula', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: jest.fn().mockResolvedValue(null)
    }) as jest.Mock

    await expect(
      httpRequest.get('character')
    ).rejects.toThrow('Houve um erro ao processar a requisição')
  })

  it('deve usar a mensagem padrão quando não for possível ler a resposta de erro', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      json: jest.fn().mockRejectedValue(new Error('Invalid JSON'))
    }) as jest.Mock

    await expect(
      httpRequest.get('character')
    ).rejects.toThrow('Houve um erro ao processar a requisição')
  })

  it('deve lançar erro de timeout quando a requisição exceder o tempo limite', async () => {
    const abortError = new Error('The operation was aborted')
    abortError.name = 'AbortError'
    jest.useFakeTimers()

    global.fetch = jest.fn((_url, options) => new Promise((_, reject) => {
      options.signal.addEventListener('abort', () => reject(abortError))
    })) as jest.Mock

    try {
      const request = httpRequest.get('character')
      const requestExpectation = expect(request).rejects.toThrow(
        'Tempo de requisição excedido'
      )
      await jest.advanceTimersByTimeAsync(8000)

      await requestExpectation
    } finally {
      jest.useRealTimers()
    }
  })

  it('deve propagar rejeições que não sejam instâncias de Error', async () => {
    global.fetch = jest.fn().mockRejectedValue('Falha desconhecida') as jest.Mock

    await expect(
      httpRequest.get('character')
    ).rejects.toBe('Falha desconhecida')
  })

  it('deve falhar explicitamente quando BASE_URL não estiver definida', async () => {
    const originalBaseUrl = process.env.BASE_URL
    let requestWithoutBaseUrl: typeof httpRequest | undefined

    try {
      delete process.env.BASE_URL
      jest.isolateModules(() => {
        requestWithoutBaseUrl = jest.requireActual<
          typeof import('@/shared/lib/httpRequest')
        >('@/shared/lib/httpRequest').httpRequest
      })
    } finally {
      if (originalBaseUrl === undefined) {
        delete process.env.BASE_URL
      } else {
        process.env.BASE_URL = originalBaseUrl
      }
    }

    if (!requestWithoutBaseUrl) {
      throw new Error('Não foi possível carregar o módulo httpRequest')
    }

    await expect(
      requestWithoutBaseUrl.get('character')
    ).rejects.toThrow('BASE_URL não definida')
  })
})