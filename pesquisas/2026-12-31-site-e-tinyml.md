# Onde fica o site e quanto sobra para o TinyML

Data: 2026-12-31. Placa: ESP32-D0WD-V3, 4 MB de flash, provavelmente sem PSRAM.

## Medido neste projeto (compilação de teste, divisão padrão)

| Versão | Programa | RAM fixa |
|---|---|---|
| Olhos | 450.092 bytes | 23.692 bytes |
| Olhos + Wi-Fi | 1.058.568 bytes | 47.256 bytes |
| Olhos + Wi-Fi + site com página de 15 KB | 1.152.120 bytes | 51.024 bytes |
| Tudo acima + conexão segura para a IA | 1.273.400 bytes | 52.872 bytes |

O Wi-Fi pega mais RAM ao ligar. Falta medir a RAM livre na placa.

## Tamanho do TinyML

| Uso | RAM | Flash |
|---|---|---|
| Gestos com acelerômetro | 6,4 KB | 42,5 KB |
| Palavra-chave ou som de 1 s | 19,6 KB | 47,3 KB |
| Detecção de pessoa, com câmera | 100 a 160 KB | cerca de 250 KB |

As duas primeiras linhas são da Edge Impulse, para outros chips: valem como ordem de grandeza.

## Divisões da memória

| Divisão | Espaço do programa | Atualização sem fio |
|---|---|---|
| default | 1.310.720 bytes | Sim |
| min_spiffs | 1.966.080 bytes | Sim |
| huge_app | 3.145.728 bytes | Não |

## Conclusão (o usuário escolheu o site dentro do Ron)
- O recurso que vai faltar é a RAM, não o espaço para guardar o programa.
- Site dentro do Ron. Na internet, ele exigiria conexão segura aberta o tempo todo, cerca de 22 a 42 KB de RAM.
- Começar com `min_spiffs`; passar para `huge_app` se faltar espaço.
- Gestos e sons devem caber com o Wi-Fi ligado. Câmera com detecção de pessoa pede outra placa, como o ESP32-S3 com PSRAM.
- Toque, sono no escuro, susto ao sacudir ou com barulho não precisam de TinyML.

## Opção descartada, por enquanto
Site na internet: exige serviço externo, login e proteção. Volta a valer se o usuário quiser controlar o Ron à distância.

## Não confirmado
- RAM livre com Wi-Fi e conexão segura na placa.
- Se a página abre com o Ron na internet compartilhada do celular do usuário.

## Fontes
- https://docs.edgeimpulse.com/knowledge/metrics/inference-performance.md
- https://github.com/espressif/esp-tflite-micro
- https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-guides/memory-types.html
- https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-guides/wifi-driver/wifi-performance-and-power-save.html
- https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/protocols/mbedtls.html
- https://github.com/espressif/arduino-esp32/tree/master/tools/partitions
- https://developer.mozilla.org/en-US/docs/Web/Security/Mixed_content
