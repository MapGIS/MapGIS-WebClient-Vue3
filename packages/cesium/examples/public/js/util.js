'use strict'

/**
 * 获取拼接后的服务配置
 */
window.getServciesConfig = function () {
  fillServicesConfig(window.SERVICES_CONFIG)

  return window.SERVICES_CONFIG
}

/**
 * 根据服务ID获取服务信息
 *
 * @param {String} id 服务ID
 * @returns 服务信息
 */
window.getServiceURL = function (id) {
  var service = findServiceById(window.SERVICES_CONFIG, id)

  if (!service) {
    return null
  }

  if (!service.url.startsWith('http') && !service.url.startsWith('https')) {
    if (service.sourceType === 'file') {
      service.url = window.SERVERS_CONFIG.FILE_SERVER_BASE_URL + service.url
    } else {
      service.url = window.SERVERS_CONFIG.IGSERVER_BASE_URL + service.url
    }
  }

  return service
}

/**
 * 根据服务ID获取服务信息
 *
 * @param {Array} services 服务列表
 * @param {String} id 服务ID
 * @returns 服务信息
 */
function findServiceById(services, id) {
  var findedService

  for (var key in services) {
    var service = services[key]

    if (service.id === id) {
      findedService = service
    }

    if (service.children) {
      findedService = findServiceById(service.children, id)
    }

    if (findedService) {
      return findedService
    }
  }

  return findedService
}

/**
 * 填充服务列表
 * @param {Array} services 服务列表
 */
function fillServicesConfig(services) {
  services.forEach(function (service) {
    if (service.children) {
      fillServicesConfig(service.children)
    } else {
      if (!service.url.startsWith('http') && !service.url.startsWith('https')) {
        if (service.sourceType === 'file') {
          service.url = window.SERVERS_CONFIG.FILE_SERVER_BASE_URL + service.url
        } else {
          service.url = window.SERVERS_CONFIG.IGSERVER_BASE_URL + service.url
        }
      }
    }
  })
}
