from confluent_kafka import Producer

# Минимальная и правильная конфигурация для Producer
config = {
    'bootstrap.servers': '192.168.1.104:9092',  # Не забудьте порт!
    'client.dns.lookup': 'use_all_dns_ips',      # Решение проблемы с localhost
}

producer = Producer(config)

def send_message(topic, message):
    try:
        producer.produce(topic, value=message)
        producer.flush()  # flush() после каждого сообщения не эффективен, но надежен для тестов
        print(f"Message sent to {topic}: {message}")
    except Exception as e:
        print(f"Failed to send message: {e}")

send_message('test_topic', 'Hello Kafka World!')

# def delivery_report(err, msg):
#     if err is not None:
#         print(f'Message delivery failed: {err}')
#     else:
#         print(f'Message delivered to {msg.topic()} [{msg.partition()}]')

# # используем эту функцию при отправке
# producer.produce('test_topic', 'Hello again!', callback=delivery_report)
# producer.flush()

# config['enable.auto.commit'] = True
# config['auto.commit.interval.ms'] = 1000

# config['enable.auto.commit'] = False

# for msg in consumer:
#     process_message(msg)
#     consumer.commit()

# import json
# import random
# import time
# from confluent_kafka import Producer

# # конфигурация Producer'а
# config = {
#     'bootstrap.servers': '192.168.1.104:9092',
#     'client.id': 'python-producer'
# }
# producer = Producer(config)

# # функция для генерации случайных данных
# def generate_data():
#     return {
#         'sensor_id': random.randint(1, 100),
#         'temperature': random.uniform(20.0, 30.0),
#         'humidity': random.uniform(30.0, 50.0),
#         'timestamp': int(time.time())
#     }

# # функция для сериализации данных в JSON
# def serialize_data(data):
#     return json.dumps(data)

# # функция для отправки сообщения
# def send_message(topic, data):
#     producer.produce(topic, value=data)
#     producer.flush()

# # основной цикл отправки сообщений
# try:
#     while True:
#         # генерируем случайные данные
#         data = generate_data()
        
#         # сериализуем данные
#         serialized_data = serialize_data(data)

#         # отправляем данные в Kafka
#         send_message('sensor_data', serialized_data)

#         # логирование отправленного сообщения
#         print(f'Sent data: {serialized_data}')

#         # пауза между отправками
#         time.sleep(1)
# except KeyboardInterrupt:
#     print('Stopped.')

# producer.close()