// @ts-check

import DeveloperError from "../Core/DeveloperError.js";

/** @import Cartesian3 from "../Core/Cartesian3.js"; */

/** @typedef {new (accessor: GeometryAccessor) => GeometryReader} GeometryReaderConstructor */
/** @typedef {new (accessor: GeometryAccessor) => GeometryWriter} GeometryWriterConstructor */

/**
 * Adaptor class for reading and writing mesh geometry, agnostic of the underlying rendering representation.
 * Geometry-owning classes must implement a GeometryReader and GeometryWriter to use this adaptor.
 *
 * The methods {@link GeometryAccessor#withReadAccess} and {@link GeometryAccessor#withWriteAccess} allow the
 * implementation to create short-lived reader and writer objects that can acquire resources on creation and
 * release them after the access scope dies.
 *
 * Generally speaking, assume acquiring read or write access is slow and should only be called as needed (i.e. batched reads/writes when possible, not for each element read / written).
 *
 * Other notes:
 *  - Callbacks are expected to complete synchronously.
 *  - No checks or enforcement is performed to prevent nested contexts.
 *
 * @private
 */
class GeometryAccessor {
  /**
   * @protected
   * @param {GeometryReaderConstructor} [ReaderType=GeometryReader] The reader type used for scoped read sessions.
   * @param {GeometryWriterConstructor} [WriterType=GeometryWriter] The writer type used for scoped write sessions.
   */
  constructor(ReaderType = GeometryReader, WriterType = GeometryWriter) {
    this._ReaderType = ReaderType;
    this._WriterType = WriterType;
  }

  /**
   * Executes a function in a context that provides geometry read access.
   *
   * @template T
   * @param {(reader: GeometryReader) => T} callback The callback to run.
   * @returns {T} The callback result.
   */
  withReadAccess(callback) {
    const reader = new this._ReaderType(this);
    try {
      return callback(reader);
    } finally {
      reader.destroy();
    }
  }

  /**
   * Executes a function in a context that provides geometry write access.
   *
   * @template T
   * @param {(writer: GeometryWriter) => T} callback The callback to run.
   * @returns {T} The callback result.
   */
  withWriteAccess(callback) {
    const writer = new this._WriterType(this);
    try {
      return callback(writer);
    } finally {
      writer.destroy();
    }
  }
}

/**
 * Abstract base class for a scoped geometry read session.
 * them when {@link GeometryReader#destroy} is called.
 *
 * @abstract
 * @private
 */
class GeometryReader {
  /**
   * Creates a scoped geometry read session.
   * Implementations may use this to temporarily acquire resources for reading.
   *
   * @param {GeometryAccessor} accessor The accessor that owns this session.
   */
  constructor(accessor) {
    if (new.target === GeometryReader) {
      DeveloperError.throwInstantiationError();
    }

    this._accessor = accessor;
  }

  /**
   * Releases resources acquired for this read session.
   */
  destroy() {
    DeveloperError.throwInstantiationError();
  }

  /**
   * Gets the number of faces in the geometry.
   *
   * @returns {number}
   */
  getFaceCount() {
    DeveloperError.throwInstantiationError();
  }

  /**
   * Gets the number of render vertices in a given face.
   *
   * @param {number} faceIndex The face index.
   * @returns {number}
   */
  getFaceVertexCount(faceIndex) {
    DeveloperError.throwInstantiationError();
  }

  /**
   * Gets the render vertex index for a face corner.
   * Vertices must be returned in winding order around the face.
   *
   * @param {number} faceIndex The face index.
   * @param {number} vertexIndex The vertex index within the face.
   * @returns {number}
   */
  getFaceVertexIndex(faceIndex, vertexIndex) {
    DeveloperError.throwInstantiationError();
  }

  /**
   * Gets the model-space position of a render vertex.
   *
   * @param {number} vertexIndex The render vertex index.
   * @returns {Cartesian3}
   */
  getVertexPosition(vertexIndex) {
    DeveloperError.throwInstantiationError();
  }
}

/**
 * Abstract base class for a scoped geometry write session.
 *
 * @abstract
 * @private
 */
class GeometryWriter {
  /**
   * Creates a scoped geometry write session.
   * Implementations may use this to temporarily acquire resources for writing.
   *
   * @param {GeometryAccessor} accessor The accessor that owns this session.
   */
  constructor(accessor) {
    if (new.target === GeometryWriter) {
      DeveloperError.throwInstantiationError();
    }
  }

  /**
   * Releases resources acquired for this write session.
   */
  destroy() {
    DeveloperError.throwInstantiationError();
  }

  /**
   * Updates the model-space position of a render vertex.
   *
   * @param {number} vertexIndex The render vertex index.
   * @param {Cartesian3} position The new position for the vertex.
   */
  setVertexPosition(vertexIndex, position) {
    DeveloperError.throwInstantiationError();
  }
}

export { GeometryReader, GeometryWriter };
export default GeometryAccessor;
